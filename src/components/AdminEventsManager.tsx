import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  checkInByQrToken,
  countConfirmedGuests,
  deleteEvent,
  listEvents,
  publishEvent,
  toggleGuestCheckIn,
  type EventPage,
} from "@/lib/events";
import { eventPackages, getEventPackage } from "@/data/event-packages";
import { QrScanner } from "@/components/QrScanner";

export function AdminEventsManager() {
  const [events, setEvents] = useState<EventPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await listEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const filtered = events.filter((event) => {
    const matchesStatus = statusFilter === "all" || event.status === statusFilter;
    const term = query.trim().toLowerCase();
    const matchesQuery =
      !term ||
      event.title.toLowerCase().includes(term) ||
      event.venue.toLowerCase().includes(term) ||
      event.category.toLowerCase().includes(term) ||
      event.slug.toLowerCase().includes(term);
    return matchesStatus && matchesQuery;
  });

  const selectedEvent = events.find((e) => e.slug === selectedSlug) ?? null;

  const totalGuests = events.reduce((sum, e) => sum + countConfirmedGuests(e), 0);
  const publishedCount = events.filter((e) => e.status === "published").length;
  const totalCheckedIn = events.reduce(
    (sum, e) => sum + e.rsvps.filter((r) => Boolean(r.checkedInAt)).length,
    0,
  );

  const handlePublish = async (slug: string) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await publishEvent(slug);
      setEvents((prev) => prev.map((item) => (item.slug === slug ? updated : item)));
      setNotice(`"${updated.title}" is now published.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish event.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCheckIn = async (slug: string, rsvpId: string) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await toggleGuestCheckIn(slug, rsvpId);
      setEvents((prev) => prev.map((item) => (item.slug === slug ? result.event : item)));
      setNotice(
        result.checkedIn
          ? `${result.guest.guestName} marked as checked in.`
          : `${result.guest.guestName} check-in removed.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update check-in.");
    } finally {
      setBusy(false);
    }
  };

  const handleQrCheckIn = async (slug: string, rawToken: string) => {
    if (!rawToken.trim()) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await checkInByQrToken(slug, rawToken.trim());
      setEvents((prev) => prev.map((item) => (item.slug === slug ? result.event : item)));
      setNotice(
        result.alreadyCheckedIn
          ? `${result.guest.guestName} is already checked in.`
          : `${result.guest.guestName} checked in via QR!`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid QR token.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (slug: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await deleteEvent(slug);
      setEvents((prev) => prev.filter((item) => item.slug !== slug));
      if (selectedSlug === slug) setSelectedSlug(null);
      setNotice(`"${title}" has been deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete event.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Events Management</h2>
          <p className="text-xs text-muted-foreground">
            Manage event pages, RSVPs, guest lists, packages, and QR check-in.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-accent"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Events Page
          </Link>
          <Link
            to="/events/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Event
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Events</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{events.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Published</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{publishedCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Confirmed Guests (RSVPs)</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{totalGuests}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">QR Checked In</p>
          <p className="mt-1 text-2xl font-semibold text-blue-700">{totalCheckedIn}</p>
        </div>
      </div>

      {/* Alerts */}
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Package Summary */}
      <div className="grid gap-3 md:grid-cols-3">
        {eventPackages.map((pkg) => (
          <div
            key={pkg.slug}
            className="rounded-xl border border-border bg-background/60 p-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">{pkg.name}</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                Rs {pkg.price.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-muted-foreground">
              Up to {pkg.guestLimit.toLocaleString()} guests • {pkg.activeDays} days active
            </p>
            <p className="mt-1 font-medium text-foreground/80">
              {pkg.slug === "essential-event" ? "Event QR Code" : "QR Check-in Included"}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by title, venue, category..."
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </label>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          {(["all", "published", "draft"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                statusFilter === status
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Events Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="p-8 text-center text-xs text-muted-foreground">Loading events...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground">
            No events found. Click <strong>Create Event</strong> to add your first event page.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Package</th>
                  <th className="px-4 py-3 font-medium">Guests / RSVP</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((event) => {
                  const pkg = getEventPackage(event.packageSlug);
                  const confirmed = countConfirmedGuests(event);
                  const checkedIn = event.rsvps.filter((r) => Boolean(r.checkedInAt)).length;
                  return (
                    <tr key={event.id} className="hover:bg-accent/40">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{event.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {event.venue} • {event.category}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{pkg.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          Rs {pkg.price.toLocaleString()}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="flex items-center gap-1 font-medium text-foreground">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" />
                          {confirmed} / {event.capacity}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {event.rsvps.length} RSVPs • {checkedIn} checked in
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${
                            event.status === "published"
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : "bg-amber-50 text-amber-700 ring-amber-200"
                          }`}
                        >
                          {event.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {event.status === "draft" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handlePublish(event.slug)}
                              className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedSlug((prev) =>
                                prev === event.slug ? null : event.slug,
                              )
                            }
                            className="rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-accent"
                          >
                            Manage Guests
                          </button>
                          <Link
                            to="/events/$slug"
                            params={{ slug: event.slug }}
                            className="rounded-md border border-border bg-background p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                            title="Open public event page"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDelete(event.slug, event.title)}
                            className="rounded-md border border-rose-200 bg-rose-50 p-1 text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                            title="Delete event"
                            aria-label={`Delete ${event.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Event Guest & QR Check-in Drawer */}
      {selectedEvent && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div>
              <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <CalendarDays className="h-4 w-4 text-primary" />
                {selectedEvent.title} — Guest List & QR Check-in
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selectedEvent.venue} • {selectedEvent.rsvps.length} total RSVPs •{" "}
                {countConfirmedGuests(selectedEvent)} confirmed guests
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSlug(null)}
              className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Close guest list"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* QR Check-in Bar */}
          <div className="mt-4">
            <QrScanner
              busy={busy}
              onScan={(value) => void handleQrCheckIn(selectedEvent.slug, value)}
              placeholder="Scan or paste guest QR token..."
              buttonLabel="Check In via QR"
            />
          </div>

          {/* Guest List */}
          <div className="mt-4 overflow-x-auto">
            {selectedEvent.rsvps.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No RSVPs yet for this event.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Guest</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium">Party Size</th>
                    <th className="py-2 pr-3 font-medium">Check-in</th>
                    <th className="py-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {selectedEvent.rsvps.map((rsvp) => {
                    const isCheckedIn = Boolean(rsvp.checkedInAt);
                    return (
                      <tr key={rsvp.id}>
                        <td className="py-2.5 pr-3 font-medium text-foreground">
                          {rsvp.guestName}
                          {rsvp.familyGroup && (
                            <span className="ml-1.5 text-[11px] text-muted-foreground">
                              ({rsvp.familyGroup})
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3 capitalize">
                          {rsvp.status ?? (rsvp.attending ? "yes" : "no")}
                        </td>
                        <td className="py-2.5 pr-3">{rsvp.partySize}</td>
                        <td className="py-2.5 pr-3">
                          {isCheckedIn ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Checked in
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Pending</span>
                          )}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleCheckIn(selectedEvent.slug, rsvp.id)}
                            className="rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-accent disabled:opacity-50"
                          >
                            {isCheckedIn ? "Undo Check-in" : "Mark Checked In"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
