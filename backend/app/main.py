import os

from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.cache import cache_get, cache_set, get_cache_status, get_redis_client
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


app = FastAPI(title="Milaava API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/api/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "cache": get_cache_status()}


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


class PaymentVerificationRequest(BaseModel):
    order_id: str = Field(min_length=1)
    provider_reference: str = Field(min_length=1)
    amount_cents: int = Field(ge=0)
    currency: str = Field(default="PKR", min_length=3, max_length=3)
    signature: str = Field(min_length=1)


@app.post("/api/payments/verify", tags=["payments"])
def verify_payment(payload: PaymentVerificationRequest) -> dict[str, object]:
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
    return {
        "verified": True,
        "verified_by_server": True,
        "order_id": payload.order_id,
        "provider_reference": payload.provider_reference,
        "verified_at": datetime.now(timezone.utc).isoformat(),
    }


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
