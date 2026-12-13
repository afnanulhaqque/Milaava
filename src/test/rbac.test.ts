import { describe, expect, it } from "vitest";
import {
  canCoOrganizerAccessFeature,
  canGuestViewOrRsvpWithoutRegistration,
  hasRolePermission,
  ROLE_CAPABILITIES,
  type RoleActor,
} from "@/lib/rbac";

describe("Four-role RBAC", () => {
  it("defines all four main roles", () => {
    expect(Object.keys(ROLE_CAPABILITIES)).toEqual([
      "platform_admin",
      "event_organizer",
      "co_organizer",
      "guest",
    ]);
  });

  it("allows platform_admin to manage the complete platform", () => {
    const admin: RoleActor = { userId: "a1", isRegistered: true, role: "platform_admin" };
    expect(hasRolePermission(admin, "manage_platform")).toBe(true);
    expect(hasRolePermission(admin, "create_purchased_event")).toBe(true);
    expect(hasRolePermission(admin, "manage_album")).toBe(true);
  });

  it("allows event_organizer to create and manage purchased events, but not platform-wide admin", () => {
    const organizer: RoleActor = {
      userId: "o1",
      isRegistered: true,
      role: "event_organizer",
      hasPurchasedEventPlan: true,
    };
    expect(hasRolePermission(organizer, "create_purchased_event")).toBe(true);
    expect(hasRolePermission(organizer, "manage_own_event")).toBe(true);
    expect(hasRolePermission(organizer, "assign_co_organizer")).toBe(true);
    expect(hasRolePermission(organizer, "manage_platform")).toBe(false);
  });

  it("restricts co_organizer to only the event permissions assigned by the primary organizer", () => {
    const coOrganizer: RoleActor = {
      userId: "c1",
      isRegistered: true,
      role: "co_organizer",
      assignedFeatures: ["manage_rsvps", "manage_tasks"],
    };

    expect(canCoOrganizerAccessFeature(coOrganizer, "manage_rsvps")).toBe(true);
    expect(canCoOrganizerAccessFeature(coOrganizer, "manage_tasks")).toBe(true);
    expect(canCoOrganizerAccessFeature(coOrganizer, "manage_album")).toBe(false);

    expect(hasRolePermission(coOrganizer, "manage_rsvps")).toBe(true);
    expect(hasRolePermission(coOrganizer, "manage_album")).toBe(false);
    expect(hasRolePermission(coOrganizer, "assign_co_organizer")).toBe(false);
  });

  it("allows unregistered guests to view invitations, submit RSVPs, and use permitted tools", () => {
    const guest: RoleActor = { isRegistered: false, role: "guest" };

    expect(canGuestViewOrRsvpWithoutRegistration(guest, true)).toBe(true);
    expect(canGuestViewOrRsvpWithoutRegistration(guest, false)).toBe(false);

    expect(hasRolePermission(guest, "view_invitation")).toBe(true);
    expect(hasRolePermission(guest, "submit_rsvp")).toBe(true);
    expect(hasRolePermission(guest, "use_permitted_tools")).toBe(true);
    expect(hasRolePermission(guest, "manage_rsvps")).toBe(false);
  });
});
