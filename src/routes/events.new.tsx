import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";
import {
  canPublishEvent,
  eventPackages,
  getEventPackage,
  type EventPackageSlug,
} from "@/data/event-packages";
import { createEvent, type EventFunction } from "@/lib/events";
import { supabase } from "@/lib/supabase";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/events/new")({
  head: () =>
    createPageHead({
      title: "Create an Event",
      path: "/events/new",
      noindex: true,
    }),
  validateSearch: (search: Record<string, unknown>) => ({
    package:
      typeof search.package === "string" &&
      eventPackages.some((item) => item.slug === search.package)
        ? (search.package as EventPackageSlug)
        : undefined,
  }),
  component: CreateEventPage,
});

type FunctionRow = { id: string };

function CreateEventPage() {
  const navigate = useNavigate();
  const { package: requestedPackage } = Route.useSearch();
  const [error, setError] = useState("");
  const [category, setCategory] = useState(eventCategories[0]?.name ?? "");
  const [eventType, setEventType] = useState(eventCategories[0]?.events[0] ?? "");
  const [functionRows, setFunctionRows] = useState<FunctionRow[]>([]);
  const [coverPreview, setCoverPreview] = useState("");
  const [packageSlug, setPackageSlug] = useState<EventPackageSlug>(
    requestedPackage ?? "family-celebration",
  );
  const [saving, setSaving] = useState(false);
  const options = eventCategories.find((item) => item.name === category)?.events ?? [];
  const selectedPackage = getEventPackage(packageSlug);

  useEffect(
    () => () => {
      if (coverPreview.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    },
    [coverPreview],
  );

  function chooseCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setCoverPreview(file ? URL.createObjectURL(file) : "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get("title") ?? "").trim();
    const start = String(form.get("start") ?? "");
    const end = String(form.get("end") ?? "");
    const submitter = event.nativeEvent instanceof SubmitEvent ? event.nativeEvent.submitter : null;
    const status =
      submitter instanceof HTMLButtonElement && submitter.value === "draft" ? "draft" : "published";
    const paymentStatus: "unpaid" | "paid" = "unpaid";
    if (status === "published" && !canPublishEvent(paymentStatus)) {
      setError(
        "Publishing an event requires a paid package. Save as a draft for free or complete payment first.",
      );
      setSaving(false);
      return;
    }
    const eventStart = new Date(start);
    const eventEnd = new Date(end);
    if (
      Number.isNaN(eventStart.getTime()) ||
      Number.isNaN(eventEnd.getTime()) ||
      eventEnd <= eventStart
    ) {
      setError("Choose an end time after the event start.");
      setSaving(false);
      return;
    }
    const capacity = Number(form.get("capacity"));
    if (capacity > selectedPackage.guestLimit) {
      setError(
        `${selectedPackage.name} supports up to ${selectedPackage.guestLimit.toLocaleString("en-IN")} guests.`,
      );
      setSaving(false);
      return;
    }

    const functions: EventFunction[] = [];
    for (const row of functionRows) {
      const functionTitle = String(form.get(`functionTitle-${row.id}`) ?? "").trim();
      const functionStart = String(form.get(`functionStart-${row.id}`) ?? "");
      const functionEnd = String(form.get(`functionEnd-${row.id}`) ?? "");
      const venue = String(form.get(`functionVenue-${row.id}`) ?? "").trim();
      if (!functionTitle && !functionStart && !functionEnd && !venue) continue;
      if (!functionTitle || !functionStart || !functionEnd) {
        setError("Add a name, start time, and end time for each event function.");
        setSaving(false);
        return;
      }
      const functionStartDate = new Date(functionStart);
      const functionEndDate = new Date(functionEnd);
      if (
        Number.isNaN(functionStartDate.getTime()) ||
        Number.isNaN(functionEndDate.getTime()) ||
        functionEndDate <= functionStartDate
      ) {
        setError(`Choose an end time after the start for ${functionTitle}.`);
        setSaving(false);
        return;
      }
      functions.push({
        id: crypto.randomUUID(),
        title: functionTitle,
        start: new Date(functionStart).toISOString(),
        end: new Date(functionEnd).toISOString(),
        venue,
      });
    }

    try {
      const pollOptions = ["pollOne", "pollTwo", "pollThree"]
        .map((name) => String(form.get(name) ?? "").trim())
        .filter(Boolean)
        .map((label) => ({ id: crypto.randomUUID(), label, votes: 0 }));
      const coverImage = form.get("coverImage");
      const created = await createEvent({
        title,
        category: `${category} · ${eventType}`,
        start,
        end,
        venue: String(form.get("venue") ?? "").trim(),
        address: String(form.get("address") ?? "").trim(),
        description: String(form.get("description") ?? "").trim(),
        mapUrl: String(form.get("mapUrl") ?? "").trim(),
        capacity,
        packageSlug,
        packagePriceCents: selectedPackage.price * 100,
        packageActiveUntil: new Date(
          Date.now() + selectedPackage.activeDays * 24 * 60 * 60 * 1000,
        ).toISOString(),
        visibility: form.get("visibility") === "public" ? "public" : "unlisted",
        status,
        functions,
        coverImage: coverImage instanceof File && coverImage.size > 0 ? coverImage : null,
        pollOptions,
      });
      if (status === "draft") {
        void navigate({ to: "/events" });
      } else {
        void navigate({ to: "/events/$slug", params: { slug: created.slug } });
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Your event could not be saved.");
    } finally {
      setSaving(false);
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
          <fieldset className="event-package-selector">
            <legend>Choose a one-time package</legend>
            <div className="event-package-options">
              {eventPackages.map((item) => (
                <label className={packageSlug === item.slug ? "selected" : ""} key={item.slug}>
                  <input
                    type="radio"
                    name="package"
                    value={item.slug}
                    checked={packageSlug === item.slug}
                    onChange={() => setPackageSlug(item.slug)}
                  />
                  <span className="event-package-content">
                    <span className="event-package-head">
                      <span className="event-package-title">
                        <strong>{item.name}</strong>
                        {item.featured && <small>Recommended</small>}
                      </span>
                      <b>PKR {item.price.toLocaleString("en-IN")}</b>
                    </span>
                    <em>
                      Up to {item.guestLimit.toLocaleString("en-IN")} guests · {item.activeDays}{" "}
                      days
                    </em>
                  </span>
                </label>
              ))}
            </div>
            <p>
              This is a one-time payment for one event. Your package remains active for{" "}
              {selectedPackage.activeDays} days.
            </p>
          </fieldset>
          <label>
            Event title
            <input name="title" placeholder="Ali & Ayesha's Wedding" maxLength={100} required />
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
              <input
                name="capacity"
                type="number"
                min="1"
                max={selectedPackage.guestLimit}
                defaultValue={Math.min(100, selectedPackage.guestLimit)}
                required
              />
            </label>
          </div>
          <div className="form-two">
            <label>
              Address
              <input name="address" placeholder="Street, city" required />
            </label>
            <label>
              Google Maps link
              <input
                name="mapUrl"
                type="url"
                placeholder="https://maps.google.com/..."
                maxLength={2000}
              />
            </label>
          </div>
          <label>
            A note for your guests
            <textarea
              name="description"
              placeholder="Add a welcome note, dress code, or any helpful details."
              maxLength={1000}
            />
          </label>
          <label>
            Cover image
            <input
              name="coverImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={chooseCover}
            />
            <span className="event-form-hint">JPG, PNG, or WebP, up to 1.5 MB.</span>
          </label>
          {coverPreview && (
            <img className="event-cover-preview" src={coverPreview} alt="Selected event cover" />
          )}
          <label>
            Who can view this event?
            <select name="visibility" defaultValue="unlisted">
              <option value="unlisted">Anyone with the invitation link</option>
              <option value="public">Public event</option>
            </select>
            <span className="event-form-hint">
              Public events are open to anyone who finds the link. Private invite-only access is not
              available yet.
            </span>
          </label>
          <div className="event-form-section">
            <div className="event-form-heading">
              <span>02</span>
              <div>
                <h2>Event schedule</h2>
                <p>Add each function that belongs to this celebration.</p>
              </div>
            </div>
            {functionRows.map((row, index) => (
              <div className="event-function-row" key={row.id}>
                <div className="event-function-heading">
                  <strong>Function {index + 1}</strong>
                  <button
                    className="event-remove-function"
                    type="button"
                    onClick={() =>
                      setFunctionRows((rows) => rows.filter((item) => item.id !== row.id))
                    }
                    aria-label={`Remove function ${index + 1}`}
                  >
                    <Trash2 /> Remove
                  </button>
                </div>
                <label>
                  Function name
                  <input name={`functionTitle-${row.id}`} placeholder="Mehndi" maxLength={100} />
                </label>
                <div className="form-two">
                  <label>
                    Starts
                    <input name={`functionStart-${row.id}`} type="datetime-local" />
                  </label>
                  <label>
                    Ends
                    <input name={`functionEnd-${row.id}`} type="datetime-local" />
                  </label>
                </div>
                <label>
                  Function venue (optional)
                  <input name={`functionVenue-${row.id}`} placeholder="Venue, or leave blank" />
                </label>
              </div>
            ))}
            {functionRows.length < 8 && (
              <button
                className="outline-button event-add-function"
                type="button"
                onClick={() => setFunctionRows((rows) => [...rows, { id: crypto.randomUUID() }])}
              >
                <Plus /> Add a function
              </button>
            )}
          </div>
          <div className="event-form-section">
            <div className="event-form-heading">
              <span>03</span>
              <div>
                <h2>Let family choose a date</h2>
                <p>Add up to three options for a quick date poll.</p>
              </div>
            </div>
            <div className="form-three">
              <label>
                Option one
                <input name="pollOne" type="datetime-local" />
              </label>
              <label>
                Option two
                <input name="pollTwo" type="datetime-local" />
              </label>
              <label>
                Option three
                <input name="pollThree" type="datetime-local" />
              </label>
            </div>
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
          <div className="event-form-actions">
            <button
              type="submit"
              className="outline-button"
              name="status"
              value="draft"
              disabled={saving}
            >
              Save as draft
            </button>
            <button
              type="submit"
              className="primary-button"
              name="status"
              value="published"
              disabled={saving}
            >
              {saving ? "Saving..." : "Publish event"} <ArrowRight />
            </button>
          </div>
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
