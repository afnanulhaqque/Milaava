import { supabase } from "@/lib/supabase";
import { getEventPackage, type EventPackageSlug } from "@/data/event-packages";

export type GuestCategory = "family" | "friends" | "colleagues";

export type EventRsvp = {
  id: string;
  guestName: string;
  attending: boolean;
  status?: "yes" | "no" | "maybe";
  partySize: number;
  guestLimit?: number;
  category?: GuestCategory;
  familyGroup?: string;
  blocked?: boolean;
  functionIds?: string[];
  message: string;
  createdAt: string;
  qrToken?: string;
  checkedInAt?: string | null;
};

export type EventPollOption = {
  id: string;
  label: string;
  votes: number;
};

export type EventPhoto = {
  id: string;
  url: string;
  caption: string;
  addedAt: string;
  approved?: boolean;
};

export type EventTask = {
  id: string;
  title: string;
  category: "Food" | "Gifts" | "Purchases" | "Transport" | "Accessories" | "Other";
  assignee: string;
  quantity?: number;
  completed: boolean;
  createdAt: string;
};

export type EventFunction = {
  id: string;
  title: string;
  start: string;
  end: string;
  venue: string;
};

export type EventStatus = "draft" | "published";
export type EventVisibility = "public" | "unlisted";

export type EventPage = {
  id: string;
  slug: string;
  category: string;
  title: string;
  start: string;
  end: string;
  venue: string;
  address: string;
  description: string;
  mapUrl: string;
  coverImageUrl: string;
  capacity: number;
  packageSlug: EventPackageSlug;
  packagePriceCents: number;
  packageActiveUntil: string;
  status: EventStatus;
  visibility: EventVisibility;
  functions: EventFunction[];
  createdAt: string;
  rsvps: EventRsvp[];
  confirmedGuests?: number;
  isOwner?: boolean;
  pollOptions: EventPollOption[];
  pollClosed?: boolean;
  finalPollOptionId?: string;
  photos: EventPhoto[];
  albumVisibility?: "public" | "approved_only" | "hidden";
  tasks: EventTask[];
};

export type NewEvent = Omit<
  EventPage,
  | "id"
  | "slug"
  | "createdAt"
  | "rsvps"
  | "pollOptions"
  | "photos"
  | "tasks"
  | "mapUrl"
  | "coverImageUrl"
  | "status"
  | "visibility"
  | "functions"
> &
  Partial<
    Pick<
      EventPage,
      | "pollOptions"
      | "photos"
      | "tasks"
      | "mapUrl"
      | "coverImageUrl"
      | "status"
      | "visibility"
      | "functions"
    >
  > & { coverImage?: File | null };

const EVENTS_STORAGE_KEY = "mim-events";

type EventRow = {
  id: string;
  slug: string;
  category: string;
  title: string;
  starts_at: string;
  ends_at: string;
  venue: string;
  address: string;
  description: string;
  map_url?: string;
  cover_image_url?: string;
  capacity: number;
  package_slug: EventPackageSlug;
  package_price_cents: number;
  package_active_until: string;
  created_at: string;
  status?: EventStatus;
  visibility?: EventVisibility;
  functions?: EventFunction[];
  poll_options?: EventPollOption[];
  photos?: EventPhoto[];
  tasks?: EventTask[];
  event_rsvps?: Array<{
    id: string;
    guest_name: string;
    attending: boolean;
    party_size: number;
    message: string;
    created_at: string;
  }>;
};

function mapEventRow(row: EventRow): EventPage {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    title: row.title,
    start: row.starts_at,
    end: row.ends_at,
    venue: row.venue,
    address: row.address,
    description: row.description,
    mapUrl: row.map_url ?? "",
    coverImageUrl: row.cover_image_url ?? "",
    capacity: row.capacity,
    packageSlug: row.package_slug,
    packagePriceCents: row.package_price_cents,
    packageActiveUntil: row.package_active_until,
    status: row.status ?? "published",
    visibility: row.visibility ?? "public",
    functions: row.functions ?? [],
    createdAt: row.created_at,
    rsvps: (row.event_rsvps ?? []).map((rsvp) => ({
      id: rsvp.id,
      guestName: rsvp.guest_name,
      attending: rsvp.attending,
      partySize: rsvp.party_size,
      message: rsvp.message,
      createdAt: rsvp.created_at,
    })),
    pollOptions: row.poll_options ?? [],
    photos: row.photos ?? [],
    tasks: row.tasks ?? [],
  };
}

function readStoredEvents(): EventPage[] {
  if (typeof window === "undefined") return [];

  const stored = window.localStorage.getItem(EVENTS_STORAGE_KEY);
  if (!stored) return [];

  const events: unknown = JSON.parse(stored);
  if (!Array.isArray(events)) {
    throw new Error(
      "Saved events could not be read. Clear the browser's event data and try again.",
    );
  }
  return (events as EventPage[]).map((event) => ({
    ...event,
    mapUrl: event.mapUrl ?? "",
    coverImageUrl: event.coverImageUrl ?? "",
    status: event.status ?? "published",
    visibility: event.visibility ?? "public",
    packageSlug: event.packageSlug ?? "essential-event",
    packagePriceCents: event.packagePriceCents ?? 99900,
    packageActiveUntil:
      event.packageActiveUntil ??
      new Date(new Date(event.createdAt).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    functions: event.functions ?? [],
    pollOptions: event.pollOptions ?? [],
    photos: event.photos ?? [],
    tasks: event.tasks ?? [],
  }));
}

function writeStoredEvents(events: EventPage[]) {
  if (typeof window === "undefined") {
    throw new Error("Events can only be saved in a browser.");
  }
  window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
}

function createSlug(title: string, events: Array<{ slug: string }>) {
  const base =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || "event";
  let slug = base;

  while (events.some((event) => event.slug === slug)) {
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return slug;
}

export async function listEvents(): Promise<EventPage[]> {
  if (supabase) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return [];
    }

    const { data, error } = await supabase
      .from("events")
      .select(
        "id,slug,category,title,starts_at,ends_at,venue,address,description,map_url,cover_image_url,capacity,package_slug,package_price_cents,package_active_until,status,visibility,functions,created_at,poll_options,photos,tasks,event_rsvps(id,guest_name,attending,party_size,message,created_at)",
      )
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as EventRow[]).map(mapEventRow);
  }

  return readStoredEvents().sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function getEvent(slug: string): Promise<EventPage | null> {
  if (supabase) {
    const { data, error } = await supabase.rpc("get_event_page", { event_slug: slug });
    if (error) throw error;
    if (!data) return null;
    return {
      ...(data as Omit<EventPage, "rsvps">),
      rsvps: [],
      pollOptions:
        (data as { pollOptions?: EventPollOption[]; poll_options?: EventPollOption[] })
          .pollOptions ??
        (data as { poll_options?: EventPollOption[] }).poll_options ??
        [],
      photos: (data as { photos?: EventPhoto[] }).photos ?? [],
      tasks: (data as { tasks?: EventTask[] }).tasks ?? [],
    };
  }

  return (
    readStoredEvents().find((event) => event.slug === slug && event.status === "published") ?? null
  );
}

export async function createEvent(input: NewEvent): Promise<EventPage> {
  const eventPackage = getEventPackage(input.packageSlug);
  if (input.capacity > eventPackage.guestLimit) {
    throw new Error(
      `${eventPackage.name} supports up to ${eventPackage.guestLimit.toLocaleString("en-IN")} guests.`,
    );
  }
  if (input.packagePriceCents !== eventPackage.price * 100) {
    throw new Error("The selected package price could not be verified.");
  }
  const status = input.status ?? "published";
  const visibility = input.visibility ?? "public";
  const functions = input.functions ?? [];
  let coverImageUrl = input.coverImageUrl ?? "";
  const mapUrl = input.mapUrl?.trim() ?? "";
  const { coverImage, ...eventInput } = input;

  if (mapUrl) {
    let parsedMapUrl: URL;
    try {
      parsedMapUrl = new URL(mapUrl);
    } catch {
      throw new Error("Enter a valid Google Maps link.");
    }
    const isGoogleMapsLink =
      parsedMapUrl.hostname === "maps.google.com" ||
      parsedMapUrl.hostname === "maps.app.goo.gl" ||
      (["google.com", "www.google.com"].includes(parsedMapUrl.hostname) &&
        parsedMapUrl.pathname.startsWith("/maps"));
    if (parsedMapUrl.protocol !== "https:" || !isGoogleMapsLink) {
      throw new Error("Use a secure Google Maps link.");
    }
  }

  if (coverImage) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(coverImage.type)) {
      throw new Error("Choose a JPG, PNG, or WebP image for the event cover.");
    }
    if (coverImage.size > 1_500_000) {
      throw new Error("The event cover image must be 1.5 MB or smaller.");
    }
  }

  if (supabase) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError && !userError.message.toLowerCase().includes("auth session missing")) {
      throw userError;
    }
    if (!user) throw new Error("Sign in before creating an event page.");

    // Other hosts' unlisted events are hidden from us, so we can't check for clashes.
    // A random suffix keeps slugs unique and unlisted links hard to guess.
    const slug = `${createSlug(input.title, [])}-${crypto.randomUUID().slice(0, 8)}`;
    if (coverImage) {
      const extension = coverImage.type === "image/jpeg" ? "jpg" : coverImage.type.split("/")[1];
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("event-covers")
        .upload(path, coverImage, {
          cacheControl: "3600",
          contentType: coverImage.type,
          upsert: false,
        });
      if (uploadError) throw uploadError;
      coverImageUrl = supabase.storage.from("event-covers").getPublicUrl(path).data.publicUrl;
    }

    const { data, error } = await supabase
      .from("events")
      .insert({
        slug,
        owner_id: user.id,
        category: input.category,
        title: input.title,
        starts_at: new Date(input.start).toISOString(),
        ends_at: new Date(input.end).toISOString(),
        venue: input.venue,
        address: input.address,
        description: input.description,
        map_url: mapUrl,
        cover_image_url: coverImageUrl,
        capacity: input.capacity,
        package_slug: input.packageSlug,
        package_price_cents: input.packagePriceCents,
        package_active_until: input.packageActiveUntil,
        status,
        visibility,
        functions,
        poll_options: input.pollOptions ?? [],
        photos: input.photos ?? [],
        tasks: input.tasks ?? [],
      })
      .select(
        "id,slug,category,title,starts_at,ends_at,venue,address,description,map_url,cover_image_url,capacity,package_slug,package_price_cents,package_active_until,status,visibility,functions,created_at,poll_options,photos,tasks",
      )
      .single();
    if (error) throw error;
    return mapEventRow(data as EventRow);
  }

  const events = readStoredEvents();
  const event: EventPage = {
    ...eventInput,
    id: crypto.randomUUID(),
    slug: createSlug(input.title, events),
    mapUrl,
    coverImageUrl,
    status,
    visibility,
    functions,
    createdAt: new Date().toISOString(),
    rsvps: [],
    pollOptions: input.pollOptions ?? [],
    photos: input.photos ?? [],
    tasks: input.tasks ?? [],
  };
  if (coverImage) {
    event.coverImageUrl = await readImageAsDataUrl(coverImage);
  }
  writeStoredEvents([...events, event]);
  return event;
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The event cover image could not be read."));
        return;
      }
      resolve(reader.result);
    });
    reader.addEventListener("error", () =>
      reject(reader.error ?? new Error("The event cover image could not be read.")),
    );
    reader.readAsDataURL(file);
  });
}

export async function publishEvent(slug: string): Promise<EventPage> {
  if (supabase) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError && !userError.message.toLowerCase().includes("auth session missing")) {
      throw userError;
    }
    if (!user) throw new Error("Sign in before publishing an event.");

    const { data, error } = await supabase
      .from("events")
      .update({ status: "published" })
      .eq("slug", slug)
      .eq("owner_id", user.id)
      .select(
        "id,slug,category,title,starts_at,ends_at,venue,address,description,map_url,cover_image_url,capacity,package_slug,package_price_cents,package_active_until,status,visibility,functions,created_at,poll_options,photos,tasks",
      )
      .single();
    if (error) throw error;
    return mapEventRow(data as EventRow);
  }

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event) throw new Error("This event could not be found.");
  const updated = { ...event, status: "published" as const };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function submitRsvp(
  slug: string,
  input: Omit<EventRsvp, "id" | "createdAt">,
): Promise<EventPage> {
  if (supabase) {
    const { error } = await supabase.rpc("submit_event_rsvp", {
      p_slug: slug,
      p_guest_name: input.guestName,
      p_attending: input.attending,
      p_party_size: input.partySize,
      p_message: input.message,
    });
    if (error) throw error;
    const updated = await getEvent(slug);
    if (!updated) throw new Error("This event could not be found.");
    return updated;
  }

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const existingIndex = event.rsvps.findIndex(
    (rsvp) => rsvp.guestName.trim().toLowerCase() === input.guestName.trim().toLowerCase(),
  );
  const existingRsvp = existingIndex >= 0 ? event.rsvps[existingIndex] : undefined;
  const confirmedGuests = event.rsvps
    .filter((rsvp, idx) => rsvp.attending && idx !== existingIndex)
    .reduce((total, rsvp) => total + rsvp.partySize, 0);
  if (input.attending && confirmedGuests + input.partySize > event.capacity) {
    throw new Error("There are not enough places left for this RSVP.");
  }

  const nextRsvp: EventRsvp = {
    ...input,
    id: existingRsvp?.id ?? crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    qrToken: input.attending
      ? (existingRsvp?.qrToken ?? crypto.randomUUID().slice(0, 8).toUpperCase())
      : undefined,
    checkedInAt: existingRsvp?.checkedInAt ?? null,
  };

  const nextRsvps =
    existingIndex >= 0
      ? event.rsvps.map((rsvp, idx) => (idx === existingIndex ? nextRsvp : rsvp))
      : [...event.rsvps, nextRsvp];

  const updated: EventPage = {
    ...event,
    rsvps: nextRsvps,
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function addGuestManually(
  slug: string,
  guest: {
    guestName: string;
    category?: GuestCategory;
    familyGroup?: string;
    guestLimit?: number;
  },
): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const nextRsvp: EventRsvp = {
    id: crypto.randomUUID(),
    guestName: guest.guestName.trim(),
    attending: false,
    status: "maybe",
    partySize: 1,
    guestLimit: guest.guestLimit && guest.guestLimit > 0 ? guest.guestLimit : 1,
    category: guest.category ?? "family",
    familyGroup: guest.familyGroup?.trim() || undefined,
    message: "",
    createdAt: new Date().toISOString(),
    checkedInAt: null,
  };

  const updated: EventPage = { ...event, rsvps: [...event.rsvps, nextRsvp] };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function importGuestsCsv(slug: string, csvText: string): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const imported: EventRsvp[] = [];
  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const name = cols[0];
    if (!name || (i === 0 && name.toLowerCase() === "name")) continue;
    const rawCat = (cols[1] ?? "").toLowerCase();
    const category: GuestCategory =
      rawCat === "friends" || rawCat === "colleagues" ? rawCat : "family";
    const familyGroup = cols[2] || undefined;
    const guestLimit = Math.max(1, Number(cols[3] ?? 1) || 1);
    imported.push({
      id: crypto.randomUUID(),
      guestName: name,
      attending: false,
      status: "maybe",
      partySize: 1,
      guestLimit,
      category,
      familyGroup,
      message: "",
      createdAt: new Date().toISOString(),
      checkedInAt: null,
    });
  }

  const updated: EventPage = { ...event, rsvps: [...event.rsvps, ...imported] };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function updateGuestEntry(
  slug: string,
  rsvpId: string,
  action: "remove" | "block" | "unblock",
): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const nextRsvps =
    action === "remove"
      ? event.rsvps.filter((r) => r.id !== rsvpId)
      : event.rsvps.map((r) =>
          r.id === rsvpId
            ? {
                ...r,
                blocked: action === "block",
                attending: action === "block" ? false : r.attending,
              }
            : r,
        );

  const updated: EventPage = { ...event, rsvps: nextRsvps };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function moderateEventPhoto(
  slug: string,
  photoId: string,
  action: "approve" | "delete",
): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const nextPhotos =
    action === "delete"
      ? event.photos.filter((p) => p.id !== photoId)
      : event.photos.map((p) => (p.id === photoId ? { ...p, approved: true } : p));

  const updated: EventPage = { ...event, photos: nextPhotos };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function setAlbumVisibility(
  slug: string,
  visibility: "public" | "approved_only" | "hidden",
): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const updated: EventPage = { ...event, albumVisibility: visibility };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function closeEventPoll(slug: string): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const updated: EventPage = { ...event, pollClosed: true };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function selectFinalPollDate(slug: string, optionId: string): Promise<EventPage> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((e) => e.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const option = event.pollOptions.find((o) => o.id === optionId);
  const updated: EventPage = {
    ...event,
    pollClosed: true,
    finalPollOptionId: optionId,
    start: option ? option.label : event.start,
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export function normalizeQrToken(raw: string, slug?: string): string {
  const trimmed = raw.trim();
  const prefix = slug ? `milaava-checkin:${slug}:` : "milaava-checkin:";
  if (trimmed.toLowerCase().startsWith(prefix.toLowerCase())) {
    const parts = trimmed.split(":");
    return (parts[parts.length - 1] ?? "").trim().toUpperCase();
  }
  return trimmed.toUpperCase();
}

export async function toggleGuestCheckIn(
  slug: string,
  rsvpId: string,
): Promise<{ event: EventPage; guest: EventRsvp; checkedIn: boolean }> {
  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const target = event.rsvps.find((rsvp) => rsvp.id === rsvpId);
  if (!target) throw new Error("Guest not found.");

  const nextCheckedInAt = target.checkedInAt ? null : new Date().toISOString();
  const updatedGuest: EventRsvp = {
    ...target,
    qrToken: target.qrToken ?? (target.attending ? target.id.slice(0, 8).toUpperCase() : undefined),
    checkedInAt: nextCheckedInAt,
  };

  const updated: EventPage = {
    ...event,
    rsvps: event.rsvps.map((rsvp) => (rsvp.id === rsvpId ? updatedGuest : rsvp)),
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return { event: updated, guest: updatedGuest, checkedIn: Boolean(nextCheckedInAt) };
}

export async function checkInByQrToken(
  slug: string,
  rawToken: string,
): Promise<{ event: EventPage; guest: EventRsvp; alreadyCheckedIn: boolean }> {
  const token = normalizeQrToken(rawToken, slug);
  if (!token) throw new Error("Please enter or scan a valid QR pass.");

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");

  const target = event.rsvps.find(
    (rsvp) =>
      rsvp.attending &&
      ((rsvp.qrToken && rsvp.qrToken.toUpperCase() === token) ||
        rsvp.id.slice(0, 8).toUpperCase() === token ||
        rsvp.id.toUpperCase() === token),
  );
  if (!target) throw new Error("No attending guest matches this QR pass.");

  if (target.checkedInAt) {
    return { event, guest: target, alreadyCheckedIn: true };
  }

  const updatedGuest: EventRsvp = {
    ...target,
    qrToken: target.qrToken ?? target.id.slice(0, 8).toUpperCase(),
    checkedInAt: new Date().toISOString(),
  };
  const updated: EventPage = {
    ...event,
    rsvps: event.rsvps.map((rsvp) => (rsvp.id === target.id ? updatedGuest : rsvp)),
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return { event: updated, guest: updatedGuest, alreadyCheckedIn: false };
}

export function countConfirmedGuests(event: EventPage) {
  if (event.confirmedGuests !== undefined) return event.confirmedGuests;
  return event.rsvps
    .filter((rsvp) => rsvp.attending)
    .reduce((total, rsvp) => total + rsvp.partySize, 0);
}

export async function submitPollVote(slug: string, optionId: string): Promise<EventPage> {
  if (supabase) {
    const { error } = await supabase.rpc("submit_event_poll_vote", {
      p_slug: slug,
      p_option_id: optionId,
    });
    if (error) throw error;
    const updated = await getEvent(slug);
    if (!updated) throw new Error("This event could not be found.");
    return updated;
  }

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");
  const option = event.pollOptions.find((item) => item.id === optionId);
  if (!option) throw new Error("This date option could not be found.");

  const updated = {
    ...event,
    pollOptions: event.pollOptions.map((item) =>
      item.id === optionId ? { ...item, votes: item.votes + 1 } : item,
    ),
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function addEventPhoto(
  slug: string,
  input: Omit<EventPhoto, "id" | "addedAt">,
): Promise<EventPage> {
  if (!input.url.trim()) throw new Error("Enter a photo URL.");
  if (input.caption.length > 120) {
    throw new Error("The photo caption must be 120 characters or fewer.");
  }

  if (supabase) {
    const { error } = await supabase.rpc("add_event_photo", {
      p_slug: slug,
      p_url: input.url,
      p_caption: input.caption,
    });
    if (error) throw error;
    const updated = await getEvent(slug);
    if (!updated) throw new Error("This event could not be found.");
    return updated;
  }

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");
  const updated = {
    ...event,
    photos: [
      ...event.photos,
      { ...input, id: crypto.randomUUID(), addedAt: new Date().toISOString() },
    ],
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function addEventTask(
  slug: string,
  input: Omit<EventTask, "id" | "completed" | "createdAt">,
): Promise<EventPage> {
  if (!input.title.trim()) throw new Error("Enter a task title.");
  if (!input.assignee.trim()) throw new Error("Enter a task owner.");

  if (supabase) {
    const { error } = await supabase.rpc("add_event_task", {
      p_slug: slug,
      p_title: input.title,
      p_category: input.category,
      p_assignee: input.assignee,
    });
    if (error) throw error;
    const updated = await getEvent(slug);
    if (!updated) throw new Error("This event could not be found.");
    return updated;
  }

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");
  const updated = {
    ...event,
    tasks: [
      ...event.tasks,
      {
        ...input,
        id: crypto.randomUUID(),
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ],
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function toggleEventTask(slug: string, taskId: string): Promise<EventPage> {
  if (supabase) {
    const { error } = await supabase.rpc("toggle_event_task", {
      p_slug: slug,
      p_task_id: taskId,
    });
    if (error) throw error;
    const updated = await getEvent(slug);
    if (!updated) throw new Error("This event could not be found.");
    return updated;
  }

  const events = readStoredEvents();
  const eventIndex = events.findIndex((event) => event.slug === slug);
  const event = events[eventIndex];
  if (!event || eventIndex < 0) throw new Error("This event could not be found.");
  const task = event.tasks.find((item) => item.id === taskId);
  if (!task) throw new Error("This task could not be found.");
  const updated = {
    ...event,
    tasks: event.tasks.map((item) =>
      item.id === taskId ? { ...item, completed: !item.completed } : item,
    ),
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export async function deleteEvent(slug: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from("events").delete().eq("slug", slug);
    if (error) throw error;
    return;
  }

  const events = readStoredEvents();
  const next = events.filter((event) => event.slug !== slug);
  writeStoredEvents(next);
}
