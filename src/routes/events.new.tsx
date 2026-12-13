import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";
import { createEvent } from "@/lib/events";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/events/new")({
  head: () => ({ meta: [{ title: "Create an Event | Moments In Motion" }] }),
  component: CreateEventPage,
});

function CreateEventPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [category, setCategory] = useState(eventCategories[0]?.name ?? "");
  const [eventType, setEventType] = useState(eventCategories[0]?.events[0] ?? "");
  const options = eventCategories.find((item) => item.name === category)?.events ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const start = String(form.get("start") ?? "");
    const end = String(form.get("end") ?? "");
    if (new Date(end) <= new Date(start)) {
      setError("Choose an end time after the event start.");
      return;
    }

    try {
      const created = await createEvent({
        title,
        category: `${category} · ${eventType}`,
        start,
        end,
        venue: String(form.get("venue") ?? "").trim(),
        address: String(form.get("address") ?? "").trim(),
        description: String(form.get("description") ?? "").trim(),
        capacity: Number(form.get("capacity")),
      });
      void navigate({ to: "/events/$slug", params: { slug: created.slug } });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Your event could not be saved.");
    }
  }

  return (
    <StoreLayout>
      <section className="event-create-page page-width">
        <div className="event-create-intro">
          <p className="page-kicker">LET'S MAKE IT A MOMENT</p>
          <h1>Start with the details.</h1>
          <p>Set up your event page and invite your people with one shareable link.</p>
          <div className="event-create-promise">
            <CalendarDays />
            <span>Your event page will include the schedule, venue, map, and an RSVP form.</span>
          </div>
        </div>
        <form className="event-form" onSubmit={submit}>
          <div className="event-form-heading">
            <span>01</span>
            <div>
              <h2>Event details</h2>
              <p>Tell guests what they need to know.</p>
            </div>
          </div>
          <label>
            Event title
            <input name="title" placeholder="Ayesha & Hamza's Mehndi" maxLength={100} required />
          </label>
          <div className="form-two">
            <label>
              Category
              <select
                value={category}
                onChange={(change) => {
                  const nextCategory = eventCategories.find(
                    (item) => item.name === change.target.value,
                  );
                  setCategory(change.target.value);
                  setEventType(nextCategory?.events[0] ?? "");
                }}
              >
                {eventCategories.map((item) => (
                  <option key={item.name}>{item.name}</option>
                ))}
              </select>
            </label>
            <label>
              Occasion
              <select value={eventType} onChange={(change) => setEventType(change.target.value)}>
                {options.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-two">
            <label>
              Starts
              <input name="start" type="datetime-local" required />
            </label>
            <label>
              Ends
              <input name="end" type="datetime-local" required />
            </label>
          </div>
          <div className="form-two">
            <label>
              Venue
              <input name="venue" placeholder="The Garden Courtyard" required />
            </label>
            <label>
              Guest capacity
              <input name="capacity" type="number" min="1" max="2000" defaultValue="100" required />
            </label>
          </div>
          <label>
            Address
            <input name="address" placeholder="Street, city" required />
          </label>
          <label>
            A note for your guests
            <textarea
              name="description"
              placeholder="Add a welcome note, dress code, or any helpful details."
              maxLength={1000}
            />
          </label>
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
          <button type="submit" className="primary-button">
            Create event page <ArrowRight />
          </button>
          {!supabase && (
            <p className="event-storage-note">
              This preview saves data in this browser only. Configure Supabase to share events
              across devices.
            </p>
          )}
        </form>
      </section>
    </StoreLayout>
  );
}
