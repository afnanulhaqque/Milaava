from __future__ import annotations

import hashlib
import hmac
import json
import logging
import math
import os
import re
import secrets
import time
import uuid
from collections import deque
from contextlib import contextmanager
from datetime import datetime, timezone
from threading import Lock
from typing import Any, Iterator

from fastapi import Depends, HTTPException, Header, Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

# ---------------------------------------------------------------------------
# 1. Structured JSON Logging
# ---------------------------------------------------------------------------


class JsonFormatter(logging.Formatter):
    """Formats log records as single-line JSON for log aggregators."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        for key in (
            "request_id",
            "method",
            "path",
            "status_code",
            "duration_ms",
            "client_ip",
            "trace_id",
            "span_id",
            "user_role",
        ):
            value = getattr(record, key, None)
            if value is not None:
                payload[key] = value
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, default=str)


def configure_structured_logging(level: str | None = None) -> logging.Logger:
    log_level = (level or os.getenv("LOG_LEVEL", "INFO")).upper()
    logger = logging.getLogger("milaava")
    logger.setLevel(log_level)
    if not any(isinstance(h.formatter, JsonFormatter) for h in logger.handlers):
        handler = logging.StreamHandler()
        handler.setFormatter(JsonFormatter())
        logger.addHandler(handler)
    logger.propagate = False
    return logger


# ---------------------------------------------------------------------------
# 2. Password Hashing (PBKDF2-HMAC-SHA256, zero external C deps required)
# ---------------------------------------------------------------------------

_PBKDF2_ITERATIONS = 310_000


def hash_password(password: str) -> str:
    """Hash a plaintext password using PBKDF2-HMAC-SHA256 with a random salt."""
    if not password:
        raise ValueError("Password must not be empty")
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        _PBKDF2_ITERATIONS,
    ).hex()
    return f"pbkdf2_sha256${_PBKDF2_ITERATIONS}${salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Constant-time password verification against a stored PBKDF2 hash."""
    try:
        algorithm, iterations_str, salt, expected_digest = stored_hash.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        iterations = int(iterations_str)
    except (ValueError, AttributeError):
        return False
    actual_digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        iterations,
    ).hex()
    return hmac.compare_digest(actual_digest, expected_digest)


# ---------------------------------------------------------------------------
# 3. SQL Injection Prevention Helpers
# ---------------------------------------------------------------------------

_SAFE_IDENTIFIER_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]*$")
_DANGEROUS_SQL_RE = re.compile(
    r"(--|/\*|\*/|;\s*(drop|delete|alter|insert|update|truncate|union|select)\b)",
    re.IGNORECASE,
)


def validate_identifier(name: str) -> str:
    """Whitelist SQL column/table identifiers to prevent identifier injection."""
    if not _SAFE_IDENTIFIER_RE.match(name):
        raise ValueError(f"Invalid SQL identifier: {name!r}")
    return name


def sanitize_search_query(query: str, max_length: int = 120) -> str:
    """Sanitize user-provided search text before parameterized querying."""
    cleaned = query.strip()[:max_length]
    if _DANGEROUS_SQL_RE.search(cleaned):
        raise HTTPException(status_code=400, detail="Invalid search query syntax")
    return cleaned


def build_parameterized_filter(
    *,
    allowed_columns: set[str],
    filters: dict[str, Any],
) -> tuple[str, dict[str, Any]]:
    """Build a parameterized WHERE clause using only whitelisted column names."""
    clauses: list[str] = []
    params: dict[str, Any] = {}
    for idx, (col, val) in enumerate(filters.items()):
        if col not in allowed_columns:
            raise ValueError(f"Disallowed filter column: {col!r}")
        validate_identifier(col)
        param_name = f"p_{idx}"
        clauses.append(f"{col} = :{param_name}")
        params[param_name] = val
    return (" AND ".join(clauses) if clauses else "1 = 1"), params


# ---------------------------------------------------------------------------
# 4. Secure Cookie Helper
# ---------------------------------------------------------------------------


def set_secure_cookie(
    response: Response,
    key: str,
    value: str,
    *,
    max_age: int = 60 * 60 * 24,
    path: str = "/",
    domain: str | None = None,
) -> None:
    """Set a cookie with HttpOnly, Secure (in prod), and SameSite=Lax defaults."""
    is_prod = os.getenv("ENVIRONMENT", "development").lower() == "production"
    response.set_cookie(
        key=key,
        value=value,
        max_age=max_age,
        path=path,
        domain=domain,
        httponly=True,
        secure=is_prod,
        samesite="lax",
    )


# ---------------------------------------------------------------------------
# 5. In-Memory Sliding Window Rate Limiter (Redis-compatible interface)
# ---------------------------------------------------------------------------


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int = 120, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = {}
        self._lock = Lock()

    def allow(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._hits.setdefault(key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                retry_after = max(1, int(self.window_seconds - (now - bucket[0])))
                return False, retry_after
            bucket.append(now)
            return True, self.max_requests - len(bucket)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


rate_limiter = SlidingWindowRateLimiter(
    max_requests=int(os.getenv("RATE_LIMIT_MAX_REQUESTS", "120")),
    window_seconds=int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60")),
)


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app: Any, limiter: SlidingWindowRateLimiter | None = None) -> None:
        super().__init__(app)
        self.limiter = limiter or rate_limiter

    async def dispatch(self, request: Request, call_next: Any) -> Response:
        if request.url.path in {"/api/health", "/api/metrics"}:
            return await call_next(request)
        client_ip = request.client.host if request.client else "unknown"
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            client_ip = forwarded.split(",")[0].strip()
        allowed, value = self.limiter.allow(client_ip)
        if not allowed:
            return Response(
                content=json.dumps({"detail": "Rate limit exceeded. Try again shortly."}),
                status_code=429,
                media_type="application/json",
                headers={"Retry-After": str(value)},
            )
        response = await call_next(request)
        response.headers["X-RateLimit-Remaining"] = str(value)
        return response


# ---------------------------------------------------------------------------
# 6. Idempotency Key Store
# ---------------------------------------------------------------------------


class IdempotencyStore:
    def __init__(self, ttl_seconds: int = 86_400) -> None:
        self.ttl_seconds = ttl_seconds
        self._store: dict[str, tuple[float, dict[str, Any]]] = {}
        self._lock = Lock()

    def get(self, key: str) -> dict[str, Any] | None:
        now = time.monotonic()
        with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            expires_at, payload = entry
            if now >= expires_at:
                del self._store[key]
                return None
            return payload

    def set(self, key: str, payload: dict[str, Any]) -> None:
        with self._lock:
            self._store[key] = (time.monotonic() + self.ttl_seconds, payload)

    def clear(self) -> None:
        with self._lock:
            self._store.clear()


idempotency_store = IdempotencyStore()


# ---------------------------------------------------------------------------
# 7. API Timeout & p95 Latency Monitoring + Structured Request Logging
# ---------------------------------------------------------------------------


class LatencyMonitor:
    """Thread-safe rolling window tracker for p50/p95/p99 API latency."""

    def __init__(self, max_samples: int = 2000) -> None:
        self._samples: deque[float] = deque(maxlen=max_samples)
        self._lock = Lock()
        self.total_requests = 0
        self.error_requests = 0

    def record(self, duration_ms: float, status_code: int) -> None:
        with self._lock:
            self._samples.append(duration_ms)
            self.total_requests += 1
            if status_code >= 500:
                self.error_requests += 1

    def snapshot(self) -> dict[str, Any]:
        with self._lock:
            values = sorted(self._samples)
            count = len(values)
            total = self.total_requests
            errors = self.error_requests
        if count == 0:
            return {
                "samples": 0,
                "total_requests": total,
                "error_requests": errors,
                "p50_ms": 0.0,
                "p95_ms": 0.0,
                "p99_ms": 0.0,
                "max_ms": 0.0,
            }

        def percentile(p: float) -> float:
            idx = min(count - 1, max(0, math.ceil(p * count) - 1))
            return round(values[idx], 2)

        return {
            "samples": count,
            "total_requests": total,
            "error_requests": errors,
            "p50_ms": percentile(0.50),
            "p95_ms": percentile(0.95),
            "p99_ms": percentile(0.99),
            "max_ms": round(values[-1], 2),
        }

    def reset(self) -> None:
        with self._lock:
            self._samples.clear()
            self.total_requests = 0
            self.error_requests = 0


latency_monitor = LatencyMonitor()


# ---------------------------------------------------------------------------
# 8. OpenTelemetry Tracing Helper (uses opentelemetry-api if installed)
# ---------------------------------------------------------------------------

try:
    from opentelemetry import trace as _otel_trace

    _tracer = _otel_trace.get_tracer("milaava.api")
except ImportError:  # pragma: no cover
    _otel_trace = None  # type: ignore[assignment]
    _tracer = None


@contextmanager
def start_span(name: str, attributes: dict[str, Any] | None = None) -> Iterator[Any]:
    if _tracer is None:
        yield None
        return
    with _tracer.start_as_current_span(name) as span:
        if attributes and span is not None:
            for key, value in attributes.items():
                span.set_attribute(key, value)
        yield span


class ObservabilityMiddleware(BaseHTTPMiddleware):
    """Adds request ID, structured JSON logging, OpenTelemetry span, timeout & p95 latency."""

    def __init__(self, app: Any, logger: logging.Logger | None = None) -> None:
        super().__init__(app)
        self.logger = logger or configure_structured_logging()
        self.timeout_seconds = float(os.getenv("API_TIMEOUT_SECONDS", "15.0"))

    async def dispatch(self, request: Request, call_next: Any) -> Response:
        import asyncio

        request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
        start = time.perf_counter()
        status_code = 500
        with start_span(
            f"{request.method} {request.url.path}",
            {"http.method": request.method, "http.target": request.url.path},
        ):
            try:
                response = await asyncio.wait_for(
                    call_next(request),
                    timeout=self.timeout_seconds,
                )
                status_code = response.status_code
            except asyncio.TimeoutError:
                status_code = 504
                response = Response(
                    content=json.dumps({"detail": "Request timed out"}),
                    status_code=504,
                    media_type="application/json",
                )
            duration_ms = round((time.perf_counter() - start) * 1000, 2)
            latency_monitor.record(duration_ms, status_code)
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Response-Time-Ms"] = str(duration_ms)
            self.logger.info(
                "http_request",
                extra={
                    "request_id": request_id,
                    "method": request.method,
                    "path": request.url.path,
                    "status_code": status_code,
                    "duration_ms": duration_ms,
                    "client_ip": request.client.host if request.client else "unknown",
                },
            )
            return response


# ---------------------------------------------------------------------------
# 9. Pagination & N+1 Query Batching Helpers
# ---------------------------------------------------------------------------


def paginate_items(
    items: list[dict[str, Any]],
    *,
    page: int = 1,
    page_size: int = 20,
) -> dict[str, Any]:
    """Slice a list into a paginated envelope with total and navigation metadata."""
    safe_page = max(1, page)
    safe_size = max(1, min(100, page_size))
    total = len(items)
    total_pages = max(1, math.ceil(total / safe_size))
    offset = (safe_page - 1) * safe_size
    return {
        "items": items[offset : offset + safe_size],
        "page": safe_page,
        "page_size": safe_size,
        "total": total,
        "total_pages": total_pages,
        "has_next": safe_page < total_pages,
        "has_prev": safe_page > 1,
    }


def batch_attach_relations(
    parents: list[dict[str, Any]],
    children: list[dict[str, Any]],
    *,
    parent_key: str = "id",
    child_foreign_key: str = "event_id",
    target_field: str = "guests",
) -> list[dict[str, Any]]:
    """Attach related child rows to parent rows in O(N+M) to avoid N+1 queries."""
    grouped: dict[Any, list[dict[str, Any]]] = {}
    for child in children:
        fk = child.get(child_foreign_key)
        grouped.setdefault(fk, []).append(child)
    return [
        {**parent, target_field: grouped.get(parent.get(parent_key), [])}
        for parent in parents
    ]


# ---------------------------------------------------------------------------
# 10. FastAPI RBAC Dependency
# ---------------------------------------------------------------------------


def require_permission(action: str):
    """FastAPI dependency enforcing platform RBAC based on verified role header."""
    from app.rbac import PlatformRole, has_role_permission

    def _dependency(
        x_platform_role: str | None = Header(default=None),
        x_assigned_features: str | None = Header(default=None),
    ) -> PlatformRole:
        raw_role = (x_platform_role or PlatformRole.GUEST.value).strip().lower()
        try:
            role = PlatformRole(raw_role)
        except ValueError as error:
            raise HTTPException(status_code=403, detail="Invalid role") from error
        features = [f.strip() for f in (x_assigned_features or "").split(",") if f.strip()]
        if not has_role_permission(role=role, action=action, assigned_features=features):
            raise HTTPException(
                status_code=403,
                detail=f"Role '{role.value}' is not permitted to perform '{action}'",
            )
        return role

    return _dependency


# ---------------------------------------------------------------------------
# 11. Brotli Compression Middleware (optional brotli pkg, graceful GZip fallback)
# ---------------------------------------------------------------------------


class BrotliCompressionMiddleware(BaseHTTPMiddleware):
    """Compresses JSON/text responses with Brotli (br) when supported by client."""

    def __init__(self, app: Any, minimum_size: int = 500) -> None:
        super().__init__(app)
        self.minimum_size = minimum_size
        try:
            import brotli  # type: ignore[import-not-found]

            self._brotli = brotli
        except ImportError:
            self._brotli = None

    async def dispatch(self, request: Request, call_next: Any) -> Response:
        response = await call_next(request)
        if self._brotli is None:
            return response
        accept_encoding = request.headers.get("accept-encoding", "")
        if "br" not in accept_encoding.lower():
            return response
        if "content-encoding" in response.headers:
            return response
        content_type = response.headers.get("content-type", "")
        if not any(t in content_type for t in ("application/json", "text/")):
            return response
        body = b""
        async for chunk in response.body_iterator:  # type: ignore[attr-defined]
            body += chunk
        if len(body) < self.minimum_size:
            return Response(
                content=body,
                status_code=response.status_code,
                headers=dict(response.headers),
                media_type=response.media_type,
            )
        compressed = self._brotli.compress(body, quality=4)
        headers = {k: v for k, v in response.headers.items() if k.lower() != "content-length"}
        headers["Content-Encoding"] = "br"
        headers["Vary"] = "Accept-Encoding"
        headers["Content-Length"] = str(len(compressed))
        return Response(
            content=compressed,
            status_code=response.status_code,
            headers=headers,
            media_type=response.media_type,
        )
