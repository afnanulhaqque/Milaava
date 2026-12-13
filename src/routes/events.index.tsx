import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { supabase } from "@/lib/supabase";
import { countConfirmedGuests, listEvents, publishEvent, type EventPage } from "@/lib/events";
import { localeCode, useLocale } from "@/lib/localization";

export const Route = createFileRoute("/events/")({
  head: () => ({ meta: [{ title: "My Events | Milaava" }] }),
  component: EventsPage,
});

function EventsPage() {
  const { locale } = useLocale();
  const [events, setEvents] = useState<EventPage[]>([]);
  const [error, setError] = useState("");
  const [publishingSlug, setPublishingSlug] = useState("");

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
    setPublishingSlug(slug);
    try {
      const published = await publishEvent(slug);
      setEvents((current) => current.map((event) => (event.slug === slug ? published : event)));
    } catch (publishError) {
      setError(
        publishError instanceof Error ? publishError.message : "The event could not be published.",
      );
    } finally {
      setPublishingSlug("");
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
                  <Link to="/events/$slug" params={{ slug: event.slug }} className="outline-button">
                    View event <ArrowRight />
                  </Link>
                )}
                {event.rsvps.length > 0 && (
                  <details className="event-rsvp-summary">
                    <summary>Manage responses ({event.rsvps.length})</summary>
                    <ul>
                      {event.rsvps.map((rsvp) => (
                        <li key={rsvp.id}>
                          <span>
                            <strong>{rsvp.guestName}</strong>
                            {rsvp.message && <small>{rsvp.message}</small>}
                          </span>
                          <span>
                            {rsvp.attending ? `Attending · ${rsvp.partySize}` : "Declined"}
                          </span>
                        </li>
                      ))}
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
