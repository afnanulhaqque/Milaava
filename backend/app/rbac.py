from __future__ import annotations

from enum import Enum


class PlatformRole(str, Enum):
    PLATFORM_ADMIN = "platform_admin"
    EVENT_ORGANIZER = "event_organizer"
    CO_ORGANIZER = "co_organizer"
    GUEST = "guest"


ROLE_DESCRIPTIONS: dict[PlatformRole, str] = {
    PlatformRole.PLATFORM_ADMIN: "Manage the complete platform",
    PlatformRole.EVENT_ORGANIZER: "Create and manage purchased events",
    PlatformRole.CO_ORGANIZER: "Manage assigned event features",
    PlatformRole.GUEST: "View event, RSVP and use permitted tools",
}


def can_view_invitation_or_rsvp(*, is_authenticated: bool, event_published: bool) -> bool:
    """Guests do not need to register just to view an invitation or submit an RSVP."""
    if not event_published:
        return False
    return True


def can_co_organizer_access_feature(
    *,
    assigned_features: list[str] | set[str],
    feature: str,
) -> bool:
    """Co-organizers can only access event permissions assigned by the primary organizer."""
    return feature in assigned_features


def has_role_permission(
    *,
    role: PlatformRole,
    action: str,
    assigned_features: list[str] | set[str] | None = None,
) -> bool:
    """Evaluate permission for the four platform roles."""
    if role == PlatformRole.PLATFORM_ADMIN:
        return True
    if role == PlatformRole.EVENT_ORGANIZER:
        return action in {
            "create_event",
            "manage_own_event",
            "assign_co_organizer",
            "view_event",
            "submit_rsvp",
            "use_permitted_tools",
        }
    if role == PlatformRole.CO_ORGANIZER:
        if action in {"view_event", "submit_rsvp", "use_permitted_tools"}:
            return True
        return can_co_organizer_access_feature(
            assigned_features=assigned_features or [],
            feature=action,
        )
    # Guest
    return action in {"view_event", "submit_rsvp", "use_permitted_tools"}
