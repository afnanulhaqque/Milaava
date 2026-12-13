import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  Gift,
  ImagePlus,
  ListChecks,
  MapPin,
  ShoppingBag,
  Utensils,
  Users,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { StoreLayout } from "@/components/Storefront";
import {
  addEventPhoto,
  addEventTask,
  countConfirmedGuests,
  getEvent,
  submitPollVote,
  submitRsvp,
  toggleEventTask,
  type EventPage,
  type EventTask,
} from "@/lib/events";
import { createGoogleMapsUrl } from "@/lib/invitation";
import { localeCode, useLocale } from "@/lib/localization";

export const Route = createFileRoute("/events/$slug")({
  head: () => ({ meta: [{ title: "Event | Milaava" }] }),
  component: EventPageView,
});

function EventPageView() {
  const { slug } = Route.useParams();
  const { locale } = useLocale();
  const [event, setEvent] = useState<EventPage | null>(null);
  const [loadError, setLoadError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [coordinationError, setCoordinationError] = useState("");
  const [pollVoted, setPollVoted] = useState(false);
  const [eventUrl, setEventUrl] = useState("");

  useEffect(() => {
    setEventUrl(window.location.href);
    let active = true;
    void getEvent(slug)
      .then((savedEvent) => {
        if (active) {
          setEvent(savedEvent);
          if (savedEvent) {
            document.title = `${savedEvent.title} | Milaava`;
            const setMeta = (name: string, content: string) => {
              let element = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
              if (!element) {
                element = document.createElement("meta");
                element.name = name;
                document.head.appendChild(element);
              }
              element.content = content;
            };
            const setPropertyMeta = (property: string, content: string) => {
              let element = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
              if (!element) {
                element = document.createElement("meta");
                element.setAttribute("property", property);
                document.head.appendChild(element);
              }
              element.content = content;
            };
            setMeta("description", savedEvent.description || `Celebrate ${savedEvent.title} with Milaava.`);
            setMeta("robots", savedEvent.visibility === "public" ? "index,follow" : "noindex,nofollow");
            setPropertyMeta("og:title", savedEvent.title);
            setPropertyMeta("og:description", savedEvent.description || "View this Milaava event invitation.");
            setPropertyMeta("og:url", window.location.href);
          }
        }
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

  async function voteOnDate(eventForm: FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setCoordinationError("");
    const optionId = String(new FormData(eventForm.currentTarget).get("pollOption") ?? "");
    if (!optionId) return;
    try {
      setEvent(await submitPollVote(slug, optionId));
      setPollVoted(true);
    } catch (error) {
      setCoordinationError(
        error instanceof Error ? error.message : "Your date vote could not be saved.",
      );
    }
  }

  async function addPhoto(eventForm: FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setCoordinationError("");
    const formElement = eventForm.currentTarget;
    const form = new FormData(formElement);
    try {
      setEvent(
        await addEventPhoto(slug, {
          url: String(form.get("photoUrl") ?? "").trim(),
          caption: String(form.get("photoCaption") ?? "").trim(),
        }),
      );
      formElement.reset();
    } catch (error) {
      setCoordinationError(
        error instanceof Error ? error.message : "The photo could not be added.",
      );
    }
  }

  async function addTask(eventForm: FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setCoordinationError("");
    const formElement = eventForm.currentTarget;
    const form = new FormData(formElement);
    try {
      setEvent(
        await addEventTask(slug, {
          title: String(form.get("taskTitle") ?? "").trim(),
          category: String(form.get("taskCategory") ?? "Other") as EventTask["category"],
          assignee: String(form.get("taskAssignee") ?? "").trim(),
        }),
      );
      formElement.reset();
    } catch (error) {
      setCoordinationError(error instanceof Error ? error.message : "The task could not be added.");
    }
  }

  async function completeTask(taskId: string) {
    setCoordinationError("");
    try {
      setEvent(await toggleEventTask(slug, taskId));
    } catch (error) {
      setCoordinationError(
        error instanceof Error ? error.message : "The task could not be updated.",
      );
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
          {event.coverImageUrl && (
            <img
              className="public-event-cover"
              src={event.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          <div className="public-event-hero-inner page-width">
            <Link to="/events" className="event-back-link">
              <ArrowLeft /> My events
            </Link>
            <p className="page-kicker">{event.category}</p>
            <h1>{event.title}</h1>
            <p className="public-event-date">
              <CalendarDays />{" "}
              {start.toLocaleDateString(localeCode(locale), {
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
                  {start.toLocaleTimeString(localeCode(locale), { hour: "numeric", minute: "2-digit" })} –{" "}
                  {end.toLocaleTimeString(localeCode(locale), { hour: "numeric", minute: "2-digit" })}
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
                  href={event.mapUrl || createGoogleMapsUrl(event.venue, event.address)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps <ArrowRight />
                </a>
              </div>
            </div>
            {event.functions.length > 0 && (
              <div className="event-schedule">
                <p className="page-kicker">EVENT SCHEDULE</p>
                <h3>Celebrate with us</h3>
                <ol>
                  {event.functions.map((eventFunction) => (
                    <li key={eventFunction.id}>
                      <div>
                        <strong>{eventFunction.title}</strong>
                        <span>
                          {new Date(eventFunction.start).toLocaleDateString(localeCode(locale), {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                          })}
                          {" · "}
                          {new Date(eventFunction.start).toLocaleTimeString(localeCode(locale), {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                          {" – "}
                          {new Date(eventFunction.end).toLocaleTimeString(localeCode(locale), {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                        {eventFunction.venue && <span>{eventFunction.venue}</span>}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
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
            {eventUrl && (
              <div className="event-qr-card">
                <QRCodeSVG value={eventUrl} size={132} level="M" marginSize={1} />
                <div>
                  <strong>Scan to open this event</strong>
                  <p>Share the invitation digitally or print the code for family and guests.</p>
                </div>
              </div>
            )}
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
        <section className="event-coordination page-width">
          <div className="event-section-heading">
            <p className="page-kicker">ONE PLACE FOR EVERYONE</p>
            <h2>Plan together, without the group-chat chaos.</h2>
            <p>Vote on a date, share memories, and make sure every detail has an owner.</p>
          </div>
          {coordinationError && (
            <p className="event-error" role="alert">
              {coordinationError}
            </p>
          )}
          <div className="event-coordination-grid">
            <article className="event-coordination-card">
              <div className="event-card-heading">
                <span>
                  <BarChart3 />
                </span>
                <div>
                  <p>DATE POLL</p>
                  <h3>Which day works best?</h3>
                </div>
              </div>
              {event.pollOptions.length > 0 ? (
                <form onSubmit={voteOnDate}>
                  {event.pollOptions.map((option) => (
                    <label className="event-poll-option" key={option.id}>
                      <input type="radio" name="pollOption" value={option.id} required />
                      <span>
                        {new Date(option.label).toLocaleDateString(localeCode(locale), {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                      <strong>{option.votes} votes</strong>
                    </label>
                  ))}
                  <button type="submit" className="outline-button">
                    {pollVoted ? <Check /> : <BarChart3 />}
                    {pollVoted ? "Vote saved" : "Vote for this date"}
                  </button>
                </form>
              ) : (
                <p className="event-empty-copy">The host has not added date options yet.</p>
              )}
            </article>

            <article className="event-coordination-card">
              <div className="event-card-heading">
                <span>
                  <ImagePlus />
                </span>
                <div>
                  <p>MEMORIES</p>
                  <h3>Shared photo album</h3>
                </div>
              </div>
              {event.photos.length > 0 && (
                <div className="event-photo-grid">
                  {event.photos.map((photo) => (
                    <figure key={photo.id}>
                      <img src={photo.url} alt={photo.caption || "Event memory"} />
                      {photo.caption && <figcaption>{photo.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              )}
              <form onSubmit={addPhoto} className="event-inline-form">
                <input
                  name="photoUrl"
                  type="url"
                  placeholder="Photo URL"
                  aria-label="Photo URL"
                  required
                />
                <input
                  name="photoCaption"
                  placeholder="Caption (optional)"
                  aria-label="Photo caption"
                  maxLength={120}
                />
                <button type="submit" className="outline-button">
                  <ImagePlus /> Add photo
                </button>
              </form>
            </article>

            <article className="event-coordination-card event-task-card">
              <div className="event-card-heading">
                <span>
                  <ListChecks />
                </span>
                <div>
                  <p>COORDINATION</p>
                  <h3>Family task board</h3>
                </div>
              </div>
              <form onSubmit={addTask} className="event-task-form">
                <input name="taskTitle" placeholder="What needs doing?" required maxLength={120} />
                <select name="taskCategory" aria-label="Task category">
                  <option>Food</option>
                  <option>Gifts</option>
                  <option>Purchases</option>
                  <option>Other</option>
                </select>
                <input name="taskAssignee" placeholder="Assigned to" required maxLength={100} />
                <button type="submit" className="outline-button">
                  <ListChecks /> Add task
                </button>
              </form>
              {event.tasks.length > 0 ? (
                <ul className="event-task-list">
                  {event.tasks.map((task) => (
                    <li key={task.id} className={task.completed ? "is-complete" : ""}>
                      <button
                        type="button"
                        onClick={() => void completeTask(task.id)}
                        aria-label={`${task.completed ? "Reopen" : "Complete"} ${task.title}`}
                      >
                        {task.completed && <Check />}
                      </button>
                      <div>
                        <strong>{task.title}</strong>
                        <span>
                          {task.category === "Food" && <Utensils />}
                          {task.category === "Gifts" && <Gift />}
                          {task.category === "Purchases" && <ShoppingBag />}
                          {task.category} · {task.assignee}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="event-empty-copy">
                  Add the first item for food, gifts, or purchases.
                </p>
              )}
            </article>
          </div>
        </section>
      </section>
    </StoreLayout>
  );
}
