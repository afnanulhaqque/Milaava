import { supabase } from "@/lib/supabase";

export type EventRsvp = {
  id: string;
  guestName: string;
  attending: boolean;
  partySize: number;
  message: string;
  createdAt: string;
};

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
  capacity: number;
  createdAt: string;
  rsvps: EventRsvp[];
  confirmedGuests?: number;
};

export type NewEvent = Omit<EventPage, "id" | "slug" | "createdAt" | "rsvps">;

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
  capacity: number;
  created_at: string;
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
    capacity: row.capacity,
    createdAt: row.created_at,
    rsvps: (row.event_rsvps ?? []).map((rsvp) => ({
      id: rsvp.id,
      guestName: rsvp.guest_name,
      attending: rsvp.attending,
      partySize: rsvp.party_size,
      message: rsvp.message,
      createdAt: rsvp.created_at,
    })),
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
  return events as EventPage[];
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
    if (userError) throw userError;
    if (!user) throw new Error("Sign in to see the events in your account.");

    const { data, error } = await supabase
      .from("events")
      .select(
        "id,slug,category,title,starts_at,ends_at,venue,address,description,capacity,created_at,event_rsvps(id,guest_name,attending,party_size,message,created_at)",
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
    return { ...(data as Omit<EventPage, "rsvps">), rsvps: [] };
  }

  return readStoredEvents().find((event) => event.slug === slug) ?? null;
}

export async function createEvent(input: NewEvent): Promise<EventPage> {
  if (supabase) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error("Sign in before creating an event page.");

    const { data: existing, error: existingError } = await supabase.from("events").select("slug");
    if (existingError) throw existingError;
    const slug = createSlug(input.title, existing);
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
        capacity: input.capacity,
      })
      .select(
        "id,slug,category,title,starts_at,ends_at,venue,address,description,capacity,created_at",
      )
      .single();
    if (error) throw error;
    return mapEventRow(data as EventRow);
  }

  const events = readStoredEvents();
  const event: EventPage = {
    ...input,
    id: crypto.randomUUID(),
    slug: createSlug(input.title, events),
    createdAt: new Date().toISOString(),
    rsvps: [],
  };
  writeStoredEvents([...events, event]);
  return event;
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

  const confirmedGuests = event.rsvps
    .filter((rsvp) => rsvp.attending)
    .reduce((total, rsvp) => total + rsvp.partySize, 0);
  if (input.attending && confirmedGuests + input.partySize > event.capacity) {
    throw new Error("There are not enough places left for this RSVP.");
  }

  const updated: EventPage = {
    ...event,
    rsvps: [
      ...event.rsvps,
      { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
    ],
  };
  events[eventIndex] = updated;
  writeStoredEvents(events);
  return updated;
}

export function countConfirmedGuests(event: EventPage) {
  if (event.confirmedGuests !== undefined) return event.confirmedGuests;
  return event.rsvps
    .filter((rsvp) => rsvp.attending)
    .reduce((total, rsvp) => total + rsvp.partySize, 0);
}
