import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Palette } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { listEvents, type EventPage } from "@/lib/events";

export const Route = createFileRoute("/customize")({
  head: () => ({ meta: [{ title: "Customize Your Invitation | Moments In Motion" }] }),
  component: CustomizePage,
});

function CustomizePage() {
  const [events, setEvents] = useState<EventPage[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [designStyle, setDesignStyle] = useState("Elegant floral");
  const [accentColor, setAccentColor] = useState("#435a4c");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let active = true;
    void listEvents()
      .then((savedEvents) => {
        if (active) {
          setEvents(savedEvents);
          setSelectedSlug(savedEvents[0]?.slug ?? "");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Your events could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedEvent = events.find((event) => event.slug === selectedSlug);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <StoreLayout>
      <section className="customize-page page-width">
        <div className="customize-form">
          <p className="page-kicker">PERSONALISED DESIGN SERVICE</p>
          <h1>Customize your invitation</h1>
          <p>
            Event details live in My Events. Choose an event here and share only the design
            preferences for its invitation.
          </p>
          {sent ? (
            <div className="success-state">
              <Check />
              <h2>Request received</h2>
              <p>We will contact you on WhatsApp with the next steps.</p>
              <Link to="/events" className="primary-button">
                Back to My Events
              </Link>
            </div>
          ) : loading ? (
            <p className="event-storage-note">Loading your events...</p>
          ) : loadError ? (
            <div className="event-load-error">
              <p className="event-error" role="alert">
                {loadError}
              </p>
              {loadError.includes("Sign in") && (
                <Link to="/login" className="outline-button">
                  Sign in
                </Link>
              )}
            </div>
          ) : events.length === 0 ? (
            <div className="customize-empty">
              <h2>Create your event first</h2>
              <p>Event name, schedule, and venue are entered once in My Events.</p>
              <Link to="/events/new" className="primary-button">
                Create an event <ArrowRight />
              </Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label>
                Invitation for
                <select
                  value={selectedSlug}
                  onChange={(change) => setSelectedSlug(change.target.value)}
                  required
                >
                  {events.map((event) => (
                    <option key={event.slug} value={event.slug}>
                      {event.title}
                    </option>
                  ))}
                </select>
              </label>
              <div className="form-two">
                <label>
                  Design style
                  <select
                    value={designStyle}
                    onChange={(change) => setDesignStyle(change.target.value)}
                  >
                    <option>Elegant floral</option>
                    <option>Modern minimal</option>
                    <option>Traditional</option>
                    <option>Playful</option>
                  </select>
                </label>
                <label>
                  Accent colour
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(change) => setAccentColor(change.target.value)}
                  />
                </label>
              </div>
              <label>
                WhatsApp number
                <input name="whatsapp" type="tel" placeholder="+92 300 0000000" required />
              </label>
              <label>
                Invitation wording or design notes
                <textarea
                  name="designNotes"
                  placeholder="Share wording, motifs, or other design preferences."
                  maxLength={1000}
                />
              </label>
              <button className="primary-button" type="submit">
                Request My Design <ArrowRight />
              </button>
            </form>
          )}
        </div>
        <div className="customize-preview">
          <div className="preview-phone">
            <div
              className="phone-screen"
              style={{ background: `linear-gradient(145deg, ${accentColor}, #d6ba82)` }}
            >
              <span>{selectedEvent?.category ?? "YOUR INVITATION"}</span>
              <strong>{selectedEvent?.title ?? "Choose an event"}</strong>
              <i />
              <p>
                {selectedEvent
                  ? new Date(selectedEvent.start).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Your event date"}
              </p>
              <small>{selectedEvent?.venue ?? "Your venue"}</small>
            </div>
          </div>
          <p>
            <span />
            <Palette /> {designStyle} preview · event details from My Events
          </p>
        </div>
      </section>
    </StoreLayout>
  );
}
