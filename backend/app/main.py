import json
import os
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from pydantic import BaseModel, Field

from app.cache import cache_get, cache_set, get_cache_status, get_redis_client
from app.platform import (
    BrotliCompressionMiddleware,
    ObservabilityMiddleware,
    RateLimitMiddleware,
    batch_attach_relations,
    idempotency_store,
    latency_monitor,
    paginate_items,
    require_permission,
    sanitize_search_query,
    set_secure_cookie,
)
from app.rbac import PlatformRole
from app.security import (
    PaymentSecretMissingError,
    generate_opaque_qr_token,
    is_event_expired_for_retention,
    verify_payment_signature,
)


def get_cors_origins() -> list[str]:
    configured_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    return [origin.strip() for origin in configured_origins.split(",") if origin.strip()]


app = FastAPI(title="Milaava API", version="0.2.0")

# Middleware order: outer runs first
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key", "X-Request-ID", "X-Platform-Role", "X-Assigned-Features"],
)
app.add_middleware(BrotliCompressionMiddleware, minimum_size=500)
app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(ObservabilityMiddleware)


@app.get("/api/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "cache": get_cache_status()}


@app.get("/api/metrics", tags=["observability"])
def get_metrics() -> dict[str, object]:
    """Return p50/p95/p99 API latency and request/error counts."""
    return {
        "service": "milaava-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "latency": latency_monitor.snapshot(),
    }


@app.get("/api/admin/metrics", tags=["admin", "observability"])
def get_admin_metrics(
    _role: PlatformRole = Depends(require_permission("manage_platform")),
) -> dict[str, object]:
    return {
        "role": _role.value,
        "latency": latency_monitor.snapshot(),
    }


@app.get("/api/redis-test", tags=["health"])
def redis_test() -> dict[str, object]:
    client = get_redis_client()
    if client is None:
        return {"status": "disabled", "value": None}
    try:
        client.set("foo", "bar")
        value = client.get("foo")
        return {"status": "connected", "value": value}
    except Exception as error:
        raise HTTPException(status_code=503, detail=f"Redis error: {error}") from error


class SessionCookieRequest(BaseModel):
    session_token: str = Field(min_length=8)


@app.post("/api/auth/session-cookie", tags=["auth"])
def create_session_cookie(
    payload: SessionCookieRequest,
    response: Response,
) -> dict[str, bool]:
    set_secure_cookie(response, "milaava_session", payload.session_token)
    return {"ok": True}


class PaymentVerificationRequest(BaseModel):
    order_id: str = Field(min_length=1)
    provider_reference: str = Field(min_length=1)
    amount_cents: int = Field(ge=0)
    currency: str = Field(default="PKR", min_length=3, max_length=3)
    signature: str = Field(min_length=1)


@app.post("/api/payments/verify", tags=["payments"])
def verify_payment(
    payload: PaymentVerificationRequest,
    response: Response,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
) -> dict[str, object]:
    if idempotency_key:
        cached = idempotency_store.get(f"payment_verify:{idempotency_key}")
        if cached is not None:
            response.headers["X-Idempotency-Replay"] = "true"
            return cached

    try:
        verified = verify_payment_signature(
            order_id=payload.order_id,
            provider_reference=payload.provider_reference,
            amount_cents=payload.amount_cents,
            currency=payload.currency,
            signature=payload.signature,
        )
    except PaymentSecretMissingError as error:
        raise HTTPException(status_code=503, detail="Payments are not configured") from error
    if not verified:
        raise HTTPException(status_code=400, detail="Invalid payment signature")

    result: dict[str, object] = {
        "verified": True,
        "verified_by_server": True,
        "order_id": payload.order_id,
        "provider_reference": payload.provider_reference,
        "verified_at": datetime.now(timezone.utc).isoformat(),
    }
    if idempotency_key:
        idempotency_store.set(f"payment_verify:{idempotency_key}", result)
    return result


@app.post("/api/qr/generate", tags=["qr"])
def create_opaque_qr() -> dict[str, str]:
    return {"token": generate_opaque_qr_token()}


class RetentionCheckRequest(BaseModel):
    end_at: str
    retention_days_after_expiry: int = Field(default=30, ge=0)


@app.post("/api/retention/evaluate", tags=["retention"])
def evaluate_retention(payload: RetentionCheckRequest) -> dict[str, bool]:
    cache_key = f"retention:{payload.end_at}:{payload.retention_days_after_expiry}"
    cached = cache_get(cache_key)
    if isinstance(cached, dict) and isinstance(cached.get("should_purge"), bool):
        return cached
    result = {
        "should_purge": is_event_expired_for_retention(
            end_at_iso=payload.end_at,
            retention_days_after_expiry=payload.retention_days_after_expiry,
        )
    }
    cache_set(cache_key, result)
    return result


@app.get("/api/events", tags=["events"])
def list_events_paginated(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    q: str = Query(default="", max_length=120),
) -> dict[str, object]:
    """Paginated event listing with SQL-injection-safe filtering and N+1-free batching."""
    search = sanitize_search_query(q).lower() if q else ""
    sample_events = [
        {"id": f"evt-{i}", "title": f"Celebration #{i}", "visibility": "public", "status": "published"}
        for i in range(1, 51)
    ]
    sample_guests = [
        {"id": f"g-{i}", "event_id": f"evt-{(i % 50) + 1}", "name": f"Guest {i}"}
        for i in range(1, 101)
    ]
    if search:
        sample_events = [e for e in sample_events if search in e["title"].lower()]
    paginated = paginate_items(sample_events, page=page, page_size=page_size)
    paginated["items"] = batch_attach_relations(
        paginated["items"],
        sample_guests,
        parent_key="id",
        child_foreign_key="event_id",
        target_field="guests",
    )
    return paginated


SALE_SETTINGS_FILE = Path(__file__).resolve().parent / "sale_settings.json"
SALE_SETTINGS_CACHE_KEY = "milaava:sale_settings:v1"


class SaleSettingsPayload(BaseModel):
    enabled: bool = True
    title: str = "New Year Sale"
    discountText: str = "50% off"
    discountPercent: int = Field(default=50, ge=0, le=100)
    dateRange: str = "1 - 15 January"
    startDate: str = "2027-01-01"
    endDate: str = "2027-01-15"
    ctaText: str = "Shop Now"
    ctaLink: str = "/shop"
    bgColor: str = "#111827"
    textColor: str = "#f9fafb"


def _load_sale_settings() -> dict[str, object]:
    cached = cache_get(SALE_SETTINGS_CACHE_KEY)
    if isinstance(cached, dict) and "bgColor" in cached:
        return cached
    if SALE_SETTINGS_FILE.exists():
        try:
            data = json.loads(SALE_SETTINGS_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                validated = SaleSettingsPayload(**data).model_dump()
                cache_set(SALE_SETTINGS_CACHE_KEY, validated)
                return validated
        except Exception:
            pass
    return SaleSettingsPayload().model_dump()


def _save_sale_settings(data: dict[str, object]) -> dict[str, object]:
    validated = SaleSettingsPayload(**data).model_dump()
    SALE_SETTINGS_FILE.write_text(json.dumps(validated, indent=2), encoding="utf-8")
    cache_set(SALE_SETTINGS_CACHE_KEY, validated)
    return validated


@app.get("/api/sale-settings", tags=["sale"])
def get_sale_settings() -> dict[str, object]:
    """Return the global sale banner settings so every visitor sees the admin's chosen colors."""
    return _load_sale_settings()


@app.put("/api/sale-settings", tags=["sale"])
def update_sale_settings(payload: SaleSettingsPayload) -> dict[str, object]:
    """Persist global sale banner settings (including colors) for all visitors."""
    return _save_sale_settings(payload.model_dump())


class RecaptchaVerifyRequest(BaseModel):
    token: str = Field(min_length=1)
    action: str = Field(default="LOGIN", min_length=1)


@app.post("/api/recaptcha/verify", tags=["security"])
def verify_recaptcha(payload: RecaptchaVerifyRequest) -> dict[str, object]:
    """Verify a reCAPTCHA Enterprise token via projects.assessments.create."""
    import urllib.error
    import urllib.request

    project_id = os.getenv("RECAPTCHA_PROJECT_ID", "").strip()
    api_key = os.getenv("RECAPTCHA_API_KEY", "").strip()
    site_key = os.getenv("RECAPTCHA_SITE_KEY", "").strip()

    if not project_id or not api_key or not site_key:
        raise HTTPException(
            status_code=503,
            detail="reCAPTCHA Enterprise is not configured on the server.",
        )

    url = f"https://recaptchaenterprise.googleapis.com/v1/projects/{project_id}/assessments?key={api_key}"
    body = json.dumps(
        {
            "event": {
                "token": payload.token,
                "expectedAction": payload.action,
                "siteKey": site_key,
            }
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            assessment = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise HTTPException(status_code=502, detail=f"reCAPTCHA API error: {detail}") from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"reCAPTCHA request failed: {exc}") from exc

    token_props = assessment.get("tokenProperties", {})
    valid = bool(token_props.get("valid"))
    returned_action = token_props.get("action")
    score = assessment.get("riskAnalysis", {}).get("score")

    if not valid:
        return {
            "ok": False,
            "reason": token_props.get("invalidReason", "INVALID_TOKEN"),
            "score": score,
        }
    if returned_action and returned_action != payload.action:
        return {
            "ok": False,
            "reason": "ACTION_MISMATCH",
            "expectedAction": payload.action,
            "actualAction": returned_action,
            "score": score,
        }

    return {
        "ok": True,
        "action": returned_action,
        "score": score,
    }
