export type PlatformRole =
  | "platform_admin"
  | "event_organizer"
  | "co_organizer"
  | "guest";

export type EventFeaturePermission =
  | "manage_rsvps"
  | "manage_album"
  | "manage_tasks"
  | "manage_polls"
  | "manage_schedule";

export type PlatformAction =
  | "manage_platform"
  | "create_purchased_event"
  | "manage_own_event"
  | "assign_co_organizer"
  | "view_invitation"
  | "submit_rsvp"
  | "use_permitted_tools"
  | EventFeaturePermission;

export interface RoleActor {
  userId?: string;
  isRegistered: boolean;
  role: PlatformRole;
  hasPurchasedEventPlan?: boolean;
  assignedFeatures?: EventFeaturePermission[];
}

export const ROLE_CAPABILITIES: Record<PlatformRole, string> = {
  platform_admin: "Manage the complete platform",
  event_organizer: "Create and manage purchased events",
  co_organizer: "Manage assigned event features",
  guest: "View event, RSVP and use permitted tools",
};

/**
 * Guests do not need to register just to view an invitation or submit an RSVP.
 */
export function canGuestViewOrRsvpWithoutRegistration(
  actor: Pick<RoleActor, "role" | "isRegistered">,
  eventPublished: boolean,
): boolean {
  if (!eventPublished) {
    return false;
  }
  return actor.role === "guest" || actor.isRegistered;
}

/**
 * Co-organizers can only access the event permissions assigned by the primary organizer.
 */
export function canCoOrganizerAccessFeature(
  actor: Pick<RoleActor, "role" | "assignedFeatures">,
  feature: EventFeaturePermission,
): boolean {
  if (actor.role !== "co_organizer") {
    return false;
  }
  return Boolean(actor.assignedFeatures?.includes(feature));
}

export function hasRolePermission(actor: RoleActor, action: PlatformAction): boolean {
  switch (actor.role) {
    case "platform_admin":
      return true;

    case "event_organizer":
      if (action === "manage_platform") {
        return false;
      }
      if (action === "create_purchased_event") {
        return Boolean(actor.hasPurchasedEventPlan);
      }
      return true;

    case "co_organizer":
      if (
        action === "view_invitation" ||
        action === "submit_rsvp" ||
        action === "use_permitted_tools"
      ) {
        return true;
      }
      if (
        action === "manage_rsvps" ||
        action === "manage_album" ||
        action === "manage_tasks" ||
        action === "manage_polls" ||
        action === "manage_schedule"
      ) {
        return canCoOrganizerAccessFeature(actor, action);
      }
      return false;

    case "guest":
      return (
        action === "view_invitation" ||
        action === "submit_rsvp" ||
        action === "use_permitted_tools"
      );
  }
}
