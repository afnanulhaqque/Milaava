from __future__ import annotations

import hmac
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any


class PaymentSecretMissingError(RuntimeError):
    pass


def _get_signing_secret() -> str:
    secret = os.getenv("PAYMENT_WEBHOOK_SECRET", "").strip()
    if not secret or secret == "dev-insecure-secret-change-in-prod":
        raise PaymentSecretMissingError("PAYMENT_WEBHOOK_SECRET is not configured.")
    return secret


def verify_payment_signature(
    *,
    order_id: str,
    provider_reference: str,
    amount_cents: int,
    currency: str,
    signature: str,
) -> bool:
    """Verify payment confirmation server-side using HMAC-SHA256."""
    if not order_id or not provider_reference or amount_cents < 0 or not signature:
        return False

    payload = f"{order_id}:{provider_reference}:{amount_cents}:{currency.upper()}".encode("utf-8")
    expected = hmac.new(
        _get_signing_secret().encode("utf-8"),
        payload,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def generate_opaque_qr_token() -> str:
    """Generate a URL-safe opaque QR token that contains zero personal information."""
    return f"qr_{secrets.token_urlsafe(24)}"


def sanitize_guest_for_viewer(guest: dict[str, Any], viewer_is_organizer: bool) -> dict[str, Any]:
    """Strip guest contact details unless the viewer is the event organizer."""
    if viewer_is_organizer:
        return dict(guest)

    sanitized = dict(guest)
    for pii_field in ("email", "phone", "guest_email", "guest_phone", "contact_details", "address"):
        sanitized.pop(pii_field, None)
    return sanitized


def filter_public_events(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Exclude private and unlisted events from public search results."""
    return [
        event
        for event in events
        if event.get("visibility") == "public" and event.get("status") == "published"
    ]


def can_upload_to_album(
    *,
    album_upload_policy: str,
    is_organizer: bool,
    is_approved_guest: bool,
) -> bool:
    """Enforce album upload permissions."""
    if is_organizer:
        return True
    if album_upload_policy == "all_guests":
        return True
    if album_upload_policy == "approved_guests":
        return is_approved_guest
    return False


def is_event_expired_for_retention(
    *,
    end_at_iso: str,
    retention_days_after_expiry: int = 30,
    now: datetime | None = None,
) -> bool:
    """Return True when an event has passed its post-expiry retention window."""
    current = now or datetime.now(timezone.utc)
    end_dt = datetime.fromisoformat(end_at_iso.replace("Z", "+00:00"))
    if end_dt.tzinfo is None:
        end_dt = end_dt.replace(tzinfo=timezone.utc)
    return current >= (end_dt + timedelta(days=max(0, retention_days_after_expiry)))
