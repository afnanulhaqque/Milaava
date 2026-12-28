import hashlib
import hmac

from fastapi.testclient import TestClient

from app.main import app
from app.platform import (
    SlidingWindowRateLimiter,
    batch_attach_relations,
    build_parameterized_filter,
    hash_password,
    idempotency_store,
    latency_monitor,
    paginate_items,
    verify_password,
)


def _sign(secret: str, order_id: str, ref: str, amount: int, currency: str = "PKR") -> str:
    payload = f"{order_id}:{ref}:{amount}:{currency.upper()}".encode("utf-8")
    return hmac.new(secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()


def test_password_hashing_roundtrip() -> None:
    hashed = hash_password("StrongPass!2026")
    assert hashed.startswith("pbkdf2_sha256$")
    assert verify_password("StrongPass!2026", hashed) is True
    assert verify_password("WrongPass", hashed) is False


def test_sql_injection_helpers() -> None:
    clause, params = build_parameterized_filter(
        allowed_columns={"status", "visibility"},
        filters={"status": "published"},
    )
    assert clause == "status = :p_0"
    assert params == {"p_0": "published"}

    try:
        build_parameterized_filter(
            allowed_columns={"status"},
            filters={"status; DROP TABLE users;--": "x"},
        )
        assert False, "Expected ValueError for disallowed column"
    except ValueError:
        pass


def test_pagination_and_n_plus_one_batching() -> None:
    parents = [{"id": f"e{i}"} for i in range(1, 26)]
    children = [{"id": "c1", "event_id": "e1"}, {"id": "c2", "event_id": "e1"}, {"id": "c3", "event_id": "e2"}]
    page = paginate_items(parents, page=2, page_size=10)
    assert page["total"] == 25
    assert page["total_pages"] == 3
    assert page["has_next"] is True
    assert page["has_prev"] is True
    assert len(page["items"]) == 10

    attached = batch_attach_relations(parents[:2], children, parent_key="id", child_foreign_key="event_id", target_field="guests")
    assert len(attached[0]["guests"]) == 2
    assert len(attached[1]["guests"]) == 1


def test_rate_limiter_enforces_limit() -> None:
    limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60)
    assert limiter.allow("1.2.3.4")[0] is True
    assert limiter.allow("1.2.3.4")[0] is True
    allowed, retry_after = limiter.allow("1.2.3.4")
    assert allowed is False
    assert retry_after >= 1


def test_api_integration_flow(monkeypatch) -> None:
    secret = "test-integration-secret-value"
    monkeypatch.setenv("PAYMENT_WEBHOOK_SECRET", secret)
    idempotency_store.clear()
    latency_monitor.reset()

    client = TestClient(app)

    # Health & observability headers
    health = client.get("/api/health")
    assert health.status_code == 200
    assert "x-request-id" in health.headers
    assert "x-response-time-ms" in health.headers

    # RBAC on admin metrics
    assert client.get("/api/admin/metrics").status_code == 403
    admin_res = client.get("/api/admin/metrics", headers={"X-Platform-Role": "platform_admin"})
    assert admin_res.status_code == 200

    # Paginated & N+1-free events endpoint
    events_res = client.get("/api/events?page=1&page_size=5&q=Celebration")
    assert events_res.status_code == 200
    data = events_res.json()
    assert len(data["items"]) == 5
    assert "guests" in data["items"][0]

    # SQL injection payload rejected
    bad_res = client.get("/api/events?q='; DROP TABLE events;--")
    assert bad_res.status_code == 400

    # Idempotency key replay on payment verification
    sig = _sign(secret, "ord-1", "ref-1", 5000, "PKR")
    body = {
        "order_id": "ord-1",
        "provider_reference": "ref-1",
        "amount_cents": 5000,
        "currency": "PKR",
        "signature": sig,
    }
    first = client.post("/api/payments/verify", json=body, headers={"Idempotency-Key": "idem-123"})
    second = client.post("/api/payments/verify", json=body, headers={"Idempotency-Key": "idem-123"})
    assert first.status_code == 200
    assert second.status_code == 200
    assert second.headers.get("x-idempotency-replay") == "true"
    assert first.json()["verified_at"] == second.json()["verified_at"]

    # Secure cookies
    cookie_res = client.post("/api/auth/session-cookie", json={"session_token": "tok_1234567890"})
    assert cookie_res.status_code == 200
    set_cookie = cookie_res.headers.get("set-cookie", "").lower()
    assert "httponly" in set_cookie
    assert "samesite=lax" in set_cookie

    # p95 latency metrics endpoint
    metrics = client.get("/api/metrics")
    assert metrics.status_code == 200
    assert metrics.json()["latency"]["samples"] >= 1
    assert "p95_ms" in metrics.json()["latency"]
