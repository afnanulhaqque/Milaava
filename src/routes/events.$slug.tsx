import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  MapPin,
  Users,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { countConfirmedGuests, getEvent, submitRsvp, type EventPage } from "@/lib/events";
import { createGoogleMapsUrl } from "@/lib/invitation";

export const Route = createFileRoute("/events/$slug")({
  head: () => ({ meta: [{ title: "Event | Moments In Motion" }] }),
  component: EventPageView,
});

function EventPageView() {
  const { slug } = Route.useParams();
  const [event, setEvent] = useState<EventPage | null>(null);
  const [loadError, setLoadError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    let active = true;
    void getEvent(slug)
      .then((savedEvent) => {
        if (active) setEvent(savedEvent);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "This event could not be loaded.");
        }
      });
    return () => {
      active = false;
    };
  }, [slug]);

  async function submit(eventForm: FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setRsvpError("");
    const form = new FormData(eventForm.currentTarget);
    try {
      const updated = await submitRsvp(slug, {
        guestName: String(form.get("guestName") ?? "").trim(),
        attending: form.get("attending") === "yes",
        partySize: Number(form.get("partySize") ?? 1),
        message: String(form.get("message") ?? "").trim(),
      });
      setEvent(updated);
      setSubmitted(true);
    } catch (error) {
      setRsvpError(error instanceof Error ? error.message : "Your RSVP could not be saved.");
    }
  }

  async function copyEventLink() {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch (error) {
      setCopyError(error instanceof Error ? error.message : "The event link could not be copied.");
    }
  }

  if (loadError || !event) {
    return (
      <StoreLayout>
        <section className="event-not-found page-width">
          <p className="page-kicker">EVENT PAGE</p>
          <h1>{loadError ? "We couldn't open this event." : "This event isn't here yet."}</h1>
          <p>{loadError || "Check the link with your host, or create an event of your own."}</p>
          <Link to="/events" className="outline-button">
            <ArrowLeft /> My events
          </Link>
        </section>
      </StoreLayout>
    );
  }

  const confirmed = countConfirmedGuests(event);
  const availableSeats = Math.max(1, event.capacity - confirmed);
  const start = new Date(event.start);
  const end = new Date(event.end);

  return (
    <StoreLayout>
      <section className="public-event-page">
        <div className="public-event-hero">
          <div className="public-event-hero-inner page-width">
            <Link to="/events" className="event-back-link">
              <ArrowLeft /> My events
            </Link>
            <p className="page-kicker">{event.category}</p>
            <h1>{event.title}</h1>
            <p className="public-event-date">
              <CalendarDays />{" "}
              {start.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <button type="button" className="event-share-button" onClick={copyEventLink}>
              {copied ? <Check /> : <Copy />}
              {copied ? "Invite link copied" : "Copy invite link"}
            </button>
            {copyError && (
              <p className="event-share-error" role="alert">
                {copyError}
              </p>
            )}
            <span className="event-hero-ornament">✳</span>
          </div>
        </div>
        <div className="public-event-content page-width">
          <div className="public-event-details">
            <p className="page-kicker">SAVE THE DATE</p>
            <h2>We'd love to celebrate with you.</h2>
            {event.description && <p className="public-event-description">{event.description}</p>}
            <div className="event-detail-row">
              <span>
                <Clock3 />
              </span>
              <div>
                <strong>When</strong>
                <p>
                  {start.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} –{" "}
                  {end.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </p>
              </div>
            </div>
            <div className="event-detail-row">
              <span>
                <MapPin />
              </span>
              <div>
                <strong>Where</strong>
                <p>
                  {event.venue}
                  <br />
                  {event.address}
                </p>
                <a
                  href={createGoogleMapsUrl(event.venue, event.address)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps <ArrowRight />
                </a>
              </div>
            </div>
            <div className="event-detail-row">
              <span>
                <Users />
              </span>
              <div>
                <strong>Guest list</strong>
                <p>
                  {confirmed} of {event.capacity} places confirmed
                </p>
              </div>
            </div>
          </div>
          <div className="event-rsvp-card">
            {submitted ? (
              <div className="event-rsvp-success">
                <span>
                  <Check />
                </span>
                <p className="page-kicker">RESPONSE RECEIVED</p>
                <h2>Thank you for letting us know.</h2>
                <p>Your host's guest list has been updated.</p>
              </div>
            ) : (
              <>
                <p className="page-kicker">KINDLY RESPOND</p>
                <h2>Can you make it?</h2>
                <form onSubmit={submit}>
                  <label>
                    Your name
                    <input name="guestName" autoComplete="name" required maxLength={100} />
                  </label>
                  <label>
                    Your response
                    <select name="attending">
                      <option value="yes">Joyfully accepts</option>
                      <option value="no">Regretfully declines</option>
                    </select>
                  </label>
                  <label>
                    Number of guests
                    <input
                      name="partySize"
                      type="number"
                      min="1"
                      max={availableSeats}
                      defaultValue="1"
                      required
                    />
                  </label>
                  <label>
                    A note for the host{" "}
                    <textarea name="message" rows={3} maxLength={500} placeholder="Optional" />
                  </label>
                  {rsvpError && (
                    <p className="event-error" role="alert">
                      {rsvpError}
                    </p>
                  )}
                  <button type="submit" className="primary-button">
                    Send RSVP <ArrowRight />
                  </button>
                </form>
              </>
            )}
            <p className="event-storage-note">
              {event.confirmedGuests === undefined
                ? "Event responses are saved in this browser preview."
                : "This event page is shared with guests across devices."}
            </p>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
