import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, CheckCircle2, Plus, QrCode, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { QrScanner } from "@/components/QrScanner";
import { supabase } from "@/lib/supabase";
import {
  checkInByQrToken,
  countConfirmedGuests,
  deleteEvent,
  listEvents,
  publishEvent,
  toggleGuestCheckIn,
  type EventPage,
} from "@/lib/events";
import { localeCode, useLocale } from "@/lib/localization";

export const Route = createFileRoute("/events/")({
  head: () => ({ meta: [{ title: "My Events | Milaava" }] }),
  component: EventsPage,
});

function EventsPage() {
  const { locale } = useLocale();
  const [events, setEvents] = useState<EventPage[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [publishingSlug, setPublishingSlug] = useState("");
  const [deletingSlug, setDeletingSlug] = useState("");
  const [scannerSlug, setScannerSlug] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void listEvents()
      .then((savedEvents) => {
        if (active) setEvents(savedEvents);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : "Your events could not be loaded.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function publishDraft(slug: string) {
    setError("");
    setNotice("");
    setPublishingSlug(slug);
    try {
      const published = await publishEvent(slug);
      setEvents((current) => current.map((event) => (event.slug === slug ? published : event)));
      setNotice(`"${published.title}" published successfully.`);
    } catch (publishError) {
      setError(
        publishError instanceof Error ? publishError.message : "The event could not be published.",
      );
    } finally {
      setPublishingSlug("");
    }
  }

  async function handleDelete(slug: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This will remove the event page permanently.`)) return;
    setError("");
    setNotice("");
    setDeletingSlug(slug);
    try {
      await deleteEvent(slug);
      setEvents((current) => current.filter((event) => event.slug !== slug));
      if (scannerSlug === slug) setScannerSlug(null);
      setNotice(`"${title}" has been deleted.`);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "The event could not be deleted.",
      );
    } finally {
      setDeletingSlug("");
    }
  }

  async function handleQrCheckIn(slug: string, rawToken: string) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await checkInByQrToken(slug, rawToken);
      setEvents((current) => current.map((event) => (event.slug === slug ? result.event : event)));
      setNotice(
        result.alreadyCheckedIn
          ? `${result.guest.guestName} is already checked in.`
          : `${result.guest.guestName} checked in via QR!`,
      );
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Invalid QR code.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleCheckIn(slug: string, rsvpId: string) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await toggleGuestCheckIn(slug, rsvpId);
      setEvents((current) => current.map((event) => (event.slug === slug ? result.event : event)));
      setNotice(
        result.checkedIn
          ? `${result.guest.guestName} marked as checked in.`
          : `${result.guest.guestName} check-in removed.`,
      );
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Could not update check-in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <StoreLayout>
      <section className="events-dashboard page-width">
        <div className="events-heading">
          <div>
            <p className="page-kicker">YOUR CELEBRATIONS</p>
            <h1>My events</h1>
            <p>Keep your event details and guest responses together.</p>
          </div>
          <Link to="/events/new" className="primary-button">
            <Plus /> Create event
          </Link>
        </div>

        {notice && (
          <p
            className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
            role="status"
          >
            {notice}
          </p>
        )}
        {error && (
          <div className="event-load-error">
            <p className="event-error" role="alert">
              {error}
            </p>
            {error.includes("Sign in") && (
              <Link to="/login" className="outline-button">
                Sign in
              </Link>
            )}
          </div>
        )}
        {!error && events.length === 0 && (
          <div className="events-empty">
            <span>
              <CalendarDays />
            </span>
            <h2>Your next moment starts here</h2>
            <p>Create an event page, then share it with everyone you want there.</p>
            <Link to="/events/new" className="primary-button">
              Create your first event <ArrowRight />
            </Link>
          </div>
        )}
        {events.length > 0 && (
          <div className="events-list">
            {events.map((event) => (
              <article className="event-list-card" key={event.id}>
                <div className="event-list-date">
                  <CalendarDays />
                  <span>
                    {new Date(event.start).toLocaleDateString(localeCode(locale), {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="event-list-info">
                  <span className="event-list-category">
                    {event.category}
                    {event.status === "draft" && <span className="event-status-badge">Draft</span>}
                  </span>
                  <h2>{event.title}</h2>
                  <p>
                    {event.venue} · {new Date(event.start).toLocaleDateString(localeCode(locale))}
                  </p>
                </div>
                <div className="event-list-guests">
                  <Users />
                  {countConfirmedGuests(event)} attending
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {event.status === "draft" ? (
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => void publishDraft(event.slug)}
                      disabled={publishingSlug === event.slug}
                    >
                      {publishingSlug === event.slug ? "Publishing..." : "Publish event"}
                      <ArrowRight />
                    </button>
                  ) : (
                    <Link
                      to="/events/$slug"
                      params={{ slug: event.slug }}
                      className="outline-button"
                    >
                      View event <ArrowRight />
                    </Link>
                  )}
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() =>
                      setScannerSlug((current) => (current === event.slug ? null : event.slug))
                    }
                  >
                    <QrCode /> QR Scan
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    onClick={() => void handleDelete(event.slug, event.title)}
                    disabled={deletingSlug === event.slug}
                    aria-label={`Delete ${event.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                    {deletingSlug === event.slug ? "Deleting..." : "Delete"}
                  </button>
                </div>
                {scannerSlug === event.slug && (
                  <div className="mt-3 w-full basis-full">
                    <QrScanner
                      busy={busy}
                      onScan={(value) => void handleQrCheckIn(event.slug, value)}
                      placeholder="Scan or paste guest QR token..."
                      buttonLabel="Check In"
                    />
                  </div>
                )}
                {event.rsvps.length > 0 && (
                  <details className="event-rsvp-summary">
                    <summary>Manage responses ({event.rsvps.length})</summary>
                    <ul>
                      {event.rsvps.map((rsvp) => {
                        const isCheckedIn = Boolean(rsvp.checkedInAt);
                        return (
                          <li key={rsvp.id}>
                            <span>
                              <strong>{rsvp.guestName}</strong>
                              {rsvp.message && <small>{rsvp.message}</small>}
                            </span>
                            <span className="flex flex-wrap items-center gap-2">
                              {rsvp.attending ? `Attending · ${rsvp.partySize}` : "Declined"}
                              {isCheckedIn && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3" /> Checked in
                                </span>
                              )}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleToggleCheckIn(event.slug, rsvp.id)}
                                className="rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium hover:bg-accent disabled:opacity-50"
                              >
                                {isCheckedIn ? "Undo" : "Check in"}
                              </button>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                )}
              </article>
            ))}
          </div>
        )}
        {!supabase && (
          <p className="event-storage-note">
            Without a configured Supabase project, events are saved in this browser only.
          </p>
        )}
      </section>
    </StoreLayout>
  );
}
