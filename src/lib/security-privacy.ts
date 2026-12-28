export type EventVisibility = "public" | "unlisted" | "private";
export type AlbumUploadPolicy = "organizer_only" | "approved_guests" | "all_guests";
export type ViewerRole = "organizer" | "guest" | "anonymous";

export interface EventActor {
  userId?: string;
  role: ViewerRole;
  isApprovedGuest?: boolean;
  invitedGuestIds?: string[];
}

export interface GuestRecord {
  id: string;
  guestName: string;
  attending: boolean;
  partySize: number;
  message?: string;
  email?: string;
  phone?: string;
  contactDetails?: string;
  createdAt: string;
}

export interface EventSecurityTarget {
  id: string;
  title: string;
  status: "draft" | "published";
  visibility: EventVisibility;
  ownerId?: string;
  accessCode?: string;
  albumUploadPolicy?: AlbumUploadPolicy;
  end: string;
  retentionDaysAfterExpiry?: number;
  dataPurgedAt?: string | null;
  rsvps?: GuestRecord[];
  photos?: Array<{ id: string; url: string; caption: string; addedAt: string }>;
}

/**
 * Rule 1: Private (and unlisted/draft) events must not appear in public search results.
 */
export function filterPublicSearchEvents<
  T extends Pick<EventSecurityTarget, "status" | "visibility" | "title">,
>(events: T[], query = ""): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return events.filter((event) => {
    if (event.status !== "published" || event.visibility !== "public") {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return event.title.toLowerCase().includes(normalizedQuery);
  });
}

/**
 * Rule 2: Guest contact details must not be exposed to other guests.
 */
export function sanitizeGuestForViewer(
  guest: GuestRecord,
  viewerRole: ViewerRole,
): Omit<GuestRecord, "email" | "phone" | "contactDetails"> | GuestRecord {
  if (viewerRole === "organizer") {
    return { ...guest };
  }
  const { email: _email, phone: _phone, contactDetails: _contactDetails, ...safeGuest } = guest;
  return safeGuest;
}

/**
 * Rule 3: Album uploads must be permission controlled.
 */
export function canUploadToAlbum(
  event: Pick<EventSecurityTarget, "ownerId" | "albumUploadPolicy">,
  actor: EventActor,
): boolean {
  if (
    actor.role === "organizer" ||
    (actor.userId && event.ownerId && actor.userId === event.ownerId)
  ) {
    return true;
  }
  const policy: AlbumUploadPolicy = event.albumUploadPolicy ?? "organizer_only";
  if (policy === "all_guests") {
    return actor.role === "guest";
  }
  if (policy === "approved_guests") {
    return actor.role === "guest" && Boolean(actor.isApprovedGuest);
  }
  return false;
}

/**
 * Rule 4: Event organizers control access to their event.
 */
export function canAccessEvent(
  event: Pick<EventSecurityTarget, "id" | "status" | "visibility" | "ownerId" | "accessCode">,
  actor: EventActor,
  providedAccessCode?: string,
): boolean {
  if (
    actor.role === "organizer" ||
    (actor.userId && event.ownerId && actor.userId === event.ownerId)
  ) {
    return true;
  }
  if (event.status !== "published") {
    return false;
  }
  if (event.visibility === "public" || event.visibility === "unlisted") {
    return true;
  }
  // Private event: requires organizer, explicit invite, or matching access code
  if (actor.invitedGuestIds?.includes(event.id)) {
    return true;
  }
  if (event.accessCode && providedAccessCode && event.accessCode === providedAccessCode) {
    return true;
  }
  return false;
}

/**
 * Rule 5: Payment confirmation must be verified server side.
 */
export interface ServerPaymentVerificationInput {
  orderId: string;
  providerReference: string;
  amountCents: number;
  currency: string;
  signature: string;
  clientClaimedPaid?: boolean;
}

export interface ServerPaymentVerificationResult {
  verified: boolean;
  verifiedByServer: boolean;
  reason?: string;
}

export async function verifyPaymentServerSide(
  input: ServerPaymentVerificationInput,
  verifier: (payload: ServerPaymentVerificationInput) => Promise<ServerPaymentVerificationResult>,
): Promise<ServerPaymentVerificationResult> {
  if (!input.orderId || !input.providerReference || !input.signature) {
    return {
      verified: false,
      verifiedByServer: false,
      reason: "Missing server verification fields",
    };
  }
  const result = await verifier(input);
  if (!result.verifiedByServer || !result.verified) {
    return {
      verified: false,
      verifiedByServer: false,
      reason: result.reason ?? "Payment not verified by server",
    };
  }
  return result;
}

/**
 * Rule 6: QR tokens must not reveal personal information.
 */
export function generateOpaqueQrToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `qr_${hex}`;
}

export function isQrTokenPiiFree(
  token: string,
  personalInfo: { name?: string; email?: string; phone?: string },
): boolean {
  const normalized = token.toLowerCase();
  const candidates = [personalInfo.name, personalInfo.email, personalInfo.phone]
    .filter((v): v is string => Boolean(v && v.trim().length >= 3))
    .map((v) => v.trim().toLowerCase());

  return !candidates.some((pii) => normalized.includes(pii));
}

/**
 * Rule 7: Provide event deletion and data export options (organizer-only).
 */
export function exportEventData(event: EventSecurityTarget, actor: EventActor): string {
  const isOrganizer =
    actor.role === "organizer" || (Boolean(actor.userId) && actor.userId === event.ownerId);
  if (!isOrganizer) {
    throw new Error("Only event organizers can export event data.");
  }
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      event: {
        id: event.id,
        title: event.title,
        visibility: event.visibility,
        end: event.end,
      },
      rsvps: event.rsvps ?? [],
      photos: event.photos ?? [],
    },
    null,
    2,
  );
}

export function assertCanDeleteEvent(
  event: Pick<EventSecurityTarget, "ownerId">,
  actor: EventActor,
): void {
  const isOrganizer =
    actor.role === "organizer" || (Boolean(actor.userId) && actor.userId === event.ownerId);
  if (!isOrganizer) {
    throw new Error("Only event organizers can delete an event.");
  }
}

/**
 * Rule 8: Establish a retention policy for photos and guest data after event expiry.
 */
export const DEFAULT_RETENTION_DAYS_AFTER_EXPIRY = 30;

export function isEventPastRetentionWindow(
  event: Pick<EventSecurityTarget, "end" | "retentionDaysAfterExpiry">,
  now: Date = new Date(),
): boolean {
  const endMs = Date.parse(event.end);
  if (Number.isNaN(endMs)) {
    return false;
  }
  const retentionDays = Math.max(
    0,
    event.retentionDaysAfterExpiry ?? DEFAULT_RETENTION_DAYS_AFTER_EXPIRY,
  );
  const purgeAtMs = endMs + retentionDays * 24 * 60 * 60 * 1000;
  return now.getTime() >= purgeAtMs;
}

export function applyRetentionPolicy<T extends EventSecurityTarget>(
  event: T,
  now: Date = new Date(),
): T {
  if (!isEventPastRetentionWindow(event, now)) {
    return event;
  }
  return {
    ...event,
    photos: [],
    rsvps: [],
    dataPurgedAt: now.toISOString(),
  };
}
