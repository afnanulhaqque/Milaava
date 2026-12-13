import { describe, expect, it } from "vitest";
import {
  applyRetentionPolicy,
  assertCanDeleteEvent,
  canAccessEvent,
  canUploadToAlbum,
  exportEventData,
  filterPublicSearchEvents,
  generateOpaqueQrToken,
  isEventPastRetentionWindow,
  isQrTokenPiiFree,
  sanitizeGuestForViewer,
  verifyPaymentServerSide,
  type EventSecurityTarget,
  type GuestRecord,
} from "@/lib/security-privacy";

describe("Security and privacy rules", () => {
  it("1. excludes private and unlisted events from public search results", () => {
    const events: Array<Pick<EventSecurityTarget, "id" | "title" | "status" | "visibility">> = [
      { id: "1", title: "Public Mehndi", status: "published", visibility: "public" },
      { id: "2", title: "Private Nikkah", status: "published", visibility: "private" },
      { id: "3", title: "Unlisted Walima", status: "published", visibility: "unlisted" },
      { id: "4", title: "Draft Birthday", status: "draft", visibility: "public" },
    ];

    const results = filterPublicSearchEvents(events);
    expect(results.map((e) => e.id)).toEqual(["1"]);
  });

  it("2. strips guest contact details for non-organizer viewers", () => {
    const guest: GuestRecord = {
      id: "g1",
      guestName: "Ayesha Khan",
      attending: true,
      partySize: 2,
      email: "ayesha@example.com",
      phone: "+923001234567",
      contactDetails: "WhatsApp preferred",
      createdAt: "2026-12-01T10:00:00Z",
    };

    const forGuest = sanitizeGuestForViewer(guest, "guest");
    expect(forGuest.guestName).toBe("Ayesha Khan");
    expect("email" in forGuest).toBe(false);
    expect("phone" in forGuest).toBe(false);
    expect("contactDetails" in forGuest).toBe(false);

    const forOrganizer = sanitizeGuestForViewer(guest, "organizer");
    expect((forOrganizer as GuestRecord).email).toBe("ayesha@example.com");
  });

  it("3. enforces permission-controlled album uploads", () => {
    expect(
      canUploadToAlbum(
        { ownerId: "org-1", albumUploadPolicy: "organizer_only" },
        { role: "guest", isApprovedGuest: true },
      ),
    ).toBe(false);

    expect(
      canUploadToAlbum(
        { ownerId: "org-1", albumUploadPolicy: "approved_guests" },
        { role: "guest", isApprovedGuest: true },
      ),
    ).toBe(true);

    expect(
      canUploadToAlbum(
        { ownerId: "org-1", albumUploadPolicy: "organizer_only" },
        { userId: "org-1", role: "guest" },
      ),
    ).toBe(true);
  });

  it("4. lets event organizers control access to private events", () => {
    const privateEvent = {
      id: "evt-priv",
      status: "published" as const,
      visibility: "private" as const,
      ownerId: "org-1",
      accessCode: "FAMILY2026",
    };

    expect(canAccessEvent(privateEvent, { role: "anonymous" })).toBe(false);
    expect(canAccessEvent(privateEvent, { role: "guest", invitedGuestIds: ["evt-priv"] })).toBe(true);
    expect(canAccessEvent(privateEvent, { role: "anonymous" }, "FAMILY2026")).toBe(true);
    expect(canAccessEvent(privateEvent, { userId: "org-1", role: "organizer" })).toBe(true);
  });

  it("5. requires server-side payment verification", async () => {
    const rejected = await verifyPaymentServerSide(
      {
        orderId: "ord-1",
        providerReference: "ref-1",
        amountCents: 5000,
        currency: "PKR",
        signature: "bad-sig",
        clientClaimedPaid: true,
      },
      async () => ({ verified: false, verifiedByServer: false, reason: "Invalid signature" }),
    );
    expect(rejected.verified).toBe(false);
    expect(rejected.verifiedByServer).toBe(false);

    const accepted = await verifyPaymentServerSide(
      {
        orderId: "ord-1",
        providerReference: "ref-1",
        amountCents: 5000,
        currency: "PKR",
        signature: "valid-sig",
      },
      async () => ({ verified: true, verifiedByServer: true }),
    );
    expect(accepted.verified).toBe(true);
    expect(accepted.verifiedByServer).toBe(true);
  });

  it("6. generates opaque QR tokens that do not reveal personal information", () => {
    const token = generateOpaqueQrToken();
    expect(token.startsWith("qr_")).toBe(true);
    expect(
      isQrTokenPiiFree(token, {
        name: "Afnan",
        email: "afnan@example.com",
        phone: "03001234567",
      }),
    ).toBe(true);
  });

  it("7. provides organizer-only event export and deletion guards", () => {
    const event: EventSecurityTarget = {
      id: "evt-1",
      title: "Family Dinner",
      status: "published",
      visibility: "private",
      ownerId: "org-1",
      end: "2026-12-20T22:00:00Z",
      rsvps: [],
      photos: [],
    };

    expect(() => exportEventData(event, { role: "guest" })).toThrow();
    const exported = JSON.parse(exportEventData(event, { userId: "org-1", role: "organizer" }));
    expect(exported.event.id).toBe("evt-1");

    expect(() => assertCanDeleteEvent(event, { role: "guest" })).toThrow();
    expect(() => assertCanDeleteEvent(event, { userId: "org-1", role: "organizer" })).not.toThrow();
  });

  it("8. enforces retention policy for photos and guest data after event expiry", () => {
    const event: EventSecurityTarget = {
      id: "evt-old",
      title: "Past Event",
      status: "published",
      visibility: "private",
      end: "2026-01-01T00:00:00Z",
      retentionDaysAfterExpiry: 30,
      rsvps: [
        {
          id: "r1",
          guestName: "Guest",
          attending: true,
          partySize: 1,
          createdAt: "2025-12-20T00:00:00Z",
        },
      ],
      photos: [{ id: "p1", url: "https://example.com/p1.jpg", caption: "Photo", addedAt: "2026-01-01T00:00:00Z" }],
    };

    const beforeExpiry = new Date("2026-01-15T00:00:00Z");
    expect(isEventPastRetentionWindow(event, beforeExpiry)).toBe(false);
    expect(applyRetentionPolicy(event, beforeExpiry).photos).toHaveLength(1);

    const afterExpiry = new Date("2026-02-05T00:00:00Z");
    expect(isEventPastRetentionWindow(event, afterExpiry)).toBe(true);
    const purged = applyRetentionPolicy(event, afterExpiry);
    expect(purged.photos).toEqual([]);
    expect(purged.rsvps).toEqual([]);
    expect(purged.dataPurgedAt).toBe(afterExpiry.toISOString());
  });
});
