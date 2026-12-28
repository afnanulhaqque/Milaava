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
  QrCode,
  Search,
  Share2,
  ShoppingBag,
  UserCheck,
  Utensils,
  Users,
} from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { StoreLayout } from "@/components/Storefront";
import {
  addEventPhoto,
  addEventTask,
  addGuestManually,
  checkInByQrToken,
  closeEventPoll,
  countConfirmedGuests,
  getEvent,
  importGuestsCsv,
  moderateEventPhoto,
  selectFinalPollDate,
  setAlbumVisibility,
  submitPollVote,
  submitRsvp,
  toggleEventTask,
  toggleGuestCheckIn,
  updateGuestEntry,
  type EventPage,
  type EventRsvp,
  type EventTask,
  type GuestCategory,
} from "@/lib/events";
import { supabase } from "@/lib/supabase";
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
  const [latestRsvp, setLatestRsvp] = useState<EventRsvp | null>(null);
  const [rsvpError, setRsvpError] = useState("");
  const [guestSearch, setGuestSearch] = useState("");
  const [guestFilter, setGuestFilter] = useState<
    "all" | "attending" | "maybe" | "checked_in" | "declined"
  >("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | GuestCategory>("all");
  const [qrInput, setQrInput] = useState("");
  const [checkInFeedback, setCheckInFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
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
            setMeta(
              "description",
              savedEvent.description || `Celebrate ${savedEvent.title} with Milaava.`,
            );
            setMeta(
              "robots",
              savedEvent.visibility === "public" ? "index,follow" : "noindex,nofollow",
            );
            setPropertyMeta("og:title", savedEvent.title);
            setPropertyMeta(
              "og:description",
              savedEvent.description || "View this Milaava event invitation.",
            );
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
    const rawStatus = String(form.get("attending") ?? "yes");
    const status: "yes" | "no" | "maybe" =
      rawStatus === "no" ? "no" : rawStatus === "maybe" ? "maybe" : "yes";
    const guestName = String(form.get("guestName") ?? "").trim();
    const functionIds = form.getAll("functionIds").map(String).filter(Boolean);
    try {
      const updated = await submitRsvp(slug, {
        guestName,
        attending: status === "yes",
        status,
        partySize: Number(form.get("partySize") ?? 1),
        functionIds,
        message: String(form.get("message") ?? "").trim(),
      });
      setEvent(updated);
      const saved =
        updated.rsvps.find((r) => r.guestName.trim().toLowerCase() === guestName.toLowerCase()) ??
        updated.rsvps[updated.rsvps.length - 1];
      setLatestRsvp(saved ?? null);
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
    } catch {
      setCopyError("Could not copy the link.");
    }
  }

  async function handleQrCheckIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCheckInFeedback(null);
    try {
      const result = await checkInByQrToken(slug, qrInput);
      setEvent(result.event);
      setQrInput("");
      setCheckInFeedback({
        type: "success",
        message: result.alreadyCheckedIn
          ? `${result.guest.guestName} (Party of ${result.guest.partySize}) is already checked in.`
          : `Checked in ${result.guest.guestName} (Party of ${result.guest.partySize}).`,
      });
    } catch (error) {
      setCheckInFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not check in guest.",
      });
    }
  }

  async function handleToggleCheckIn(rsvpId: string) {
    setCheckInFeedback(null);
    try {
      const result = await toggleGuestCheckIn(slug, rsvpId);
      setEvent(result.event);
      setCheckInFeedback({
        type: "success",
        message: result.checkedIn
          ? `Checked in ${result.guest.guestName}.`
          : `Marked ${result.guest.guestName} as not checked in.`,
      });
    } catch (error) {
      setCheckInFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not update check-in status.",
      });
    }
  }

  async function handleAddGuest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const guestName = String(form.get("guestName") ?? "").trim();
    if (!guestName) return;
    const updated = await addGuestManually(slug, {
      guestName,
      category: (form.get("category") as GuestCategory) || "family",
      familyGroup: String(form.get("familyGroup") ?? "").trim(),
      guestLimit: Number(form.get("guestLimit") ?? 1),
    });
    setEvent(updated);
    e.currentTarget.reset();
  }

  async function handleCsvImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const updated = await importGuestsCsv(slug, text);
    setEvent(updated);
    e.target.value = "";
  }

  function handleExportCsv() {
    if (!event) return;
    const header = "Name,Status,PartySize,GuestLimit,Category,FamilyGroup,Blocked";
    const rows = event.rsvps.map((r) =>
      [
        `"${r.guestName.replace(/"/g, '""')}"`,
        r.attending ? "attending" : (r.status ?? "declined"),
        r.partySize,
        r.guestLimit ?? 1,
        r.category ?? "family",
        `"${(r.familyGroup ?? "").replace(/"/g, '""')}"`,
        r.blocked ? "yes" : "no",
      ].join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.slug}-guests.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleGuestAction(rsvpId: string, action: "remove" | "block" | "unblock") {
    const updated = await updateGuestEntry(slug, rsvpId, action);
    setEvent(updated);
  }

  async function handlePhotoFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === "string") {
        const updated = await addEventPhoto(slug, {
          url: reader.result,
          caption: file.name.replace(/\.[^.]+$/, ""),
        });
        setEvent(updated);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function handleModeratePhoto(photoId: string, action: "approve" | "delete") {
    const updated = await moderateEventPhoto(slug, photoId, action);
    setEvent(updated);
  }

  async function handleAlbumVisibilityChange(visibility: "public" | "approved_only" | "hidden") {
    const updated = await setAlbumVisibility(slug, visibility);
    setEvent(updated);
  }

  async function handleClosePoll() {
    const updated = await closeEventPoll(slug);
    setEvent(updated);
  }

  async function handleSelectFinalDate(optionId: string) {
    const updated = await selectFinalPollDate(slug, optionId);
    setEvent(updated);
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

  // Without Supabase this is a local preview, so the visitor is the host.
  const canEdit = !supabase || event.isOwner === true;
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
                  {start.toLocaleTimeString(localeCode(locale), {
                    hour: "numeric",
                    minute: "2-digit",
                  })}{" "}
                  –{" "}
                  {end.toLocaleTimeString(localeCode(locale), {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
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
                  <div className="flex flex-wrap items-center gap-4 mt-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`You're invited to ${event.title}! View details & RSVP: ${eventUrl}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium underline"
                    >
                      <Share2 className="h-4 w-4" /> Share on WhatsApp
                    </a>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(`You're invited: ${event.title}`)}&body=${encodeURIComponent(`You're invited to ${event.title}!\n\nView details & RSVP here: ${eventUrl}`)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium underline"
                    >
                      Share via Email
                    </a>
                  </div>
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
                {latestRsvp?.attending && latestRsvp.qrToken && (
                  <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border bg-white p-4 text-center">
                    <QRCodeSVG
                      value={`milaava-checkin:${event.slug}:${latestRsvp.qrToken}`}
                      size={128}
                      level="M"
                      marginSize={1}
                    />
                    <strong className="text-sm">Your Entry QR Pass: {latestRsvp.qrToken}</strong>
                    <p className="text-xs opacity-75">
                      Save or screenshot this pass for quick QR check-in at the venue.
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  className="secondary-button mt-4"
                  onClick={() => setSubmitted(false)}
                >
                  Update response
                </button>
              </div>
            ) : (
              <>
                <p className="page-kicker">KINDLY RESPOND</p>
                <h2>Can you make it?</h2>
                <form onSubmit={submit}>
                  <label>
                    Your name
                    <input
                      name="guestName"
                      autoComplete="name"
                      required
                      maxLength={100}
                      defaultValue={latestRsvp?.guestName ?? ""}
                    />
                  </label>
                  <label>
                    Your response
                    <select name="attending" defaultValue={latestRsvp?.status ?? "yes"}>
                      <option value="yes">Joyfully accepts</option>
                      <option value="maybe">Maybe attending</option>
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
                      defaultValue={latestRsvp?.partySize ?? 1}
                      required
                    />
                  </label>
                  {event.functions.length > 0 && (
                    <fieldset className="space-y-2 border-0 p-0">
                      <legend className="text-sm font-medium">Functions you will attend</legend>
                      <div className="flex flex-wrap gap-3">
                        {event.functions.map((fn) => (
                          <label key={fn.id} className="inline-flex items-center gap-1.5 text-sm">
                            <input
                              type="checkbox"
                              name="functionIds"
                              value={fn.id}
                              defaultChecked={latestRsvp?.functionIds?.includes(fn.id) ?? true}
                            />
                            {fn.title}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  <label>
                    A note for the host{" "}
                    <textarea
                      name="message"
                      rows={3}
                      maxLength={500}
                      placeholder="Optional"
                      defaultValue={latestRsvp?.message ?? ""}
                    />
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
            <article id="poll" className="event-coordination-card">
              <div className="event-card-heading">
                <span>
                  <BarChart3 />
                </span>
                <div className="flex-1">
                  <p>DATE POLL {event.pollClosed ? "· CLOSED" : ""}</p>
                  <h3>Which day works best?</h3>
                </div>
                {eventUrl && (
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Help us pick a date for ${event.title}! Vote here: ${eventUrl}#poll`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border px-2.5 py-1 text-xs font-medium"
                  >
                    Share poll
                  </a>
                )}
              </div>
              {event.pollOptions.length > 0 ? (
                <form onSubmit={voteOnDate}>
                  {event.pollOptions.map((option) => (
                    <div key={option.id} className="flex items-center justify-between gap-2">
                      <label className="event-poll-option flex-1">
                        <input
                          type="radio"
                          name="pollOption"
                          value={option.id}
                          required
                          disabled={event.pollClosed}
                        />
                        <span>
                          {new Date(option.label).toLocaleDateString(localeCode(locale), {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                          {event.finalPollOptionId === option.id && " ✓ Final date"}
                        </span>
                        <strong>{option.votes} votes</strong>
                      </label>
                      {event.finalPollOptionId !== option.id && (
                        <button
                          type="button"
                          onClick={() => void handleSelectFinalDate(option.id)}
                          className="rounded border px-2 py-1 text-xs"
                        >
                          Select final
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {!event.pollClosed && (
                      <>
                        <button type="submit" className="outline-button">
                          {pollVoted ? <Check /> : <BarChart3 />}
                          {pollVoted ? "Vote saved" : "Vote for this date"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleClosePoll()}
                          className="secondary-button text-xs"
                        >
                          Close poll
                        </button>
                      </>
                    )}
                  </div>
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
                <div className="flex-1">
                  <p>MEMORIES</p>
                  <h3>Shared photo album</h3>
                </div>
                <select
                  value={event.albumVisibility ?? "public"}
                  onChange={(e) =>
                    void handleAlbumVisibilityChange(
                      e.target.value as "public" | "approved_only" | "hidden",
                    )
                  }
                  aria-label="Album visibility"
                  className="rounded border px-2 py-1 text-xs"
                >
                  <option value="public">Public</option>
                  <option value="approved_only">Approved only</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
              {eventUrl && (
                <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border p-2.5 text-xs">
                  <QRCodeSVG value={`${eventUrl}#album`} size={64} level="M" marginSize={1} />
                  <div className="flex-1 min-w-[160px]">
                    <strong>Album upload link & QR</strong>
                    <p className="opacity-70 break-all">{eventUrl}#album</p>
                  </div>
                </div>
              )}
              {event.albumVisibility !== "hidden" && event.photos.length > 0 && (
                <div className="event-photo-grid">
                  {event.photos
                    .filter((p) => event.albumVisibility !== "approved_only" || p.approved)
                    .map((photo) => (
                      <figure key={photo.id}>
                        <img src={photo.url} alt={photo.caption || "Event memory"} />
                        {photo.caption && <figcaption>{photo.caption}</figcaption>}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                          {!photo.approved ? (
                            <button
                              type="button"
                              onClick={() => void handleModeratePhoto(photo.id, "approve")}
                              className="rounded border px-2 py-0.5"
                            >
                              Approve
                            </button>
                          ) : (
                            <a
                              href={photo.url}
                              download={photo.caption || `memory-${photo.id}.jpg`}
                              className="rounded border px-2 py-0.5"
                            >
                              Download
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleModeratePhoto(photo.id, "delete")}
                            className="rounded border px-2 py-0.5 text-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </figure>
                    ))}
                </div>
              )}
              {canEdit && (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className="secondary-button cursor-pointer text-xs">
                      <ImagePlus /> Upload image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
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
                </>
              )}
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
              {canEdit && (
                <>
                  <form onSubmit={addTask} className="event-task-form">
                    <input
                      name="taskTitle"
                      placeholder="What needs doing?"
                      required
                      maxLength={120}
                    />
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
                </>
              )}
              {event.tasks.length > 0 ? (
                <ul className="event-task-list">
                  {event.tasks.map((task) => (
                    <li key={task.id} className={task.completed ? "is-complete" : ""}>
                      <button
                        type="button"
                        onClick={() => void completeTask(task.id)}
                        disabled={!canEdit}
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

        <section
          className="event-coordination-section"
          aria-label="Guest management and QR check-in"
        >
          <div className="event-coordination-header">
            <div>
              <p className="page-kicker">HOST TOOLS</p>
              <h2>Guest Management & QR Check-in</h2>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="rounded-full border px-3 py-1">
                Confirmed: <strong>{confirmed}</strong> / {event.capacity}
              </span>
              <span className="rounded-full border px-3 py-1">
                Checked in:{" "}
                <strong>
                  {event.rsvps
                    .filter((r) => r.attending && r.checkedInAt)
                    .reduce((sum, r) => sum + r.partySize, 0)}
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-xl border p-4">
            <form onSubmit={handleQrCheckIn} className="flex flex-wrap items-center gap-2">
              <QrCode className="h-5 w-5 opacity-70" />
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Scan or enter guest QR pass (e.g. A1B2C3D4)"
                className="flex-1 min-w-[220px] rounded-md border px-3 py-2 text-sm"
                aria-label="Guest QR pass code"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
              >
                <UserCheck className="h-4 w-4" /> Check in
              </button>
            </form>
            {checkInFeedback && (
              <p
                className={`mt-2 text-sm ${
                  checkInFeedback.type === "error" ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {checkInFeedback.message}
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border p-2.5">
              <span className="opacity-70">Total invited</span>
              <div className="mt-0.5 text-base font-semibold">{event.capacity}</div>
            </div>
            <div className="rounded-lg border p-2.5">
              <span className="opacity-70">Confirmed</span>
              <div className="mt-0.5 text-base font-semibold">
                {event.rsvps.filter((r) => r.attending).length}
              </div>
            </div>
            <div className="rounded-lg border p-2.5">
              <span className="opacity-70">Declined</span>
              <div className="mt-0.5 text-base font-semibold">
                {event.rsvps.filter((r) => !r.attending && r.status !== "maybe").length}
              </div>
            </div>
            <div className="rounded-lg border p-2.5">
              <span className="opacity-70">Maybe</span>
              <div className="mt-0.5 text-base font-semibold">
                {event.rsvps.filter((r) => r.status === "maybe").length}
              </div>
            </div>
            <div className="rounded-lg border p-2.5">
              <span className="opacity-70">No response</span>
              <div className="mt-0.5 text-base font-semibold">
                {Math.max(0, event.capacity - event.rsvps.length)}
              </div>
            </div>
            <div className="rounded-lg border p-2.5">
              <span className="opacity-70">Expected attendees</span>
              <div className="mt-0.5 text-base font-semibold">
                {event.rsvps.filter((r) => r.attending).reduce((sum, r) => sum + r.partySize, 0)}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleAddGuest}
            className="mt-4 flex flex-wrap items-end gap-2 rounded-lg border p-3 text-xs"
          >
            <label className="flex-1 min-w-[140px]">
              Guest name
              <input
                name="guestName"
                required
                placeholder="e.g. Tariq Mahmood"
                className="mt-1 w-full rounded border px-2.5 py-1.5 text-sm"
              />
            </label>
            <label>
              Category
              <select name="category" className="mt-1 block rounded border px-2.5 py-1.5 text-sm">
                <option value="family">Family</option>
                <option value="friends">Friends</option>
                <option value="colleagues">Colleagues</option>
              </select>
            </label>
            <label>
              Family group
              <input
                name="familyGroup"
                placeholder="e.g. Khan Family"
                className="mt-1 block w-32 rounded border px-2.5 py-1.5 text-sm"
              />
            </label>
            <label>
              Limit
              <input
                name="guestLimit"
                type="number"
                min="1"
                defaultValue="1"
                className="mt-1 block w-16 rounded border px-2.5 py-1.5 text-sm"
              />
            </label>
            <button type="submit" className="primary-button text-xs">
              Add guest
            </button>
            <label className="secondary-button cursor-pointer text-xs">
              Import CSV
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvImport}
                className="hidden"
              />
            </label>
            <button type="button" onClick={handleExportCsv} className="secondary-button text-xs">
              Export CSV
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
              <input
                type="search"
                value={guestSearch}
                onChange={(e) => setGuestSearch(e.target.value)}
                placeholder="Search guests by name..."
                className="w-full rounded-md border py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  ["all", "All"],
                  ["attending", "Attending"],
                  ["maybe", "Maybe"],
                  ["checked_in", "Checked In"],
                  ["declined", "Not Attending"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGuestFilter(key)}
                  className={`rounded-full border px-3 py-1.5 font-medium ${
                    guestFilter === key ? "bg-black text-white" : ""
                  }`}
                >
                  {label}
                </button>
              ))}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as "all" | GuestCategory)}
                className="rounded-full border px-3 py-1.5 font-medium"
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                <option value="family">Family</option>
                <option value="friends">Friends</option>
                <option value="colleagues">Colleagues</option>
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {event.rsvps
              .filter((rsvp) => {
                if (
                  guestSearch &&
                  !rsvp.guestName.toLowerCase().includes(guestSearch.toLowerCase())
                ) {
                  return false;
                }
                if (categoryFilter !== "all" && (rsvp.category ?? "family") !== categoryFilter) {
                  return false;
                }
                if (guestFilter === "attending") return rsvp.attending;
                if (guestFilter === "maybe") return rsvp.status === "maybe";
                if (guestFilter === "checked_in")
                  return rsvp.attending && Boolean(rsvp.checkedInAt);
                if (guestFilter === "declined") return !rsvp.attending && rsvp.status !== "maybe";
                return true;
              })
              .map((rsvp) => (
                <div
                  key={rsvp.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                >
                  <div>
                    <strong>{rsvp.guestName}</strong>{" "}
                    <span className="opacity-70">
                      ·{" "}
                      {rsvp.blocked
                        ? "Blocked"
                        : rsvp.attending
                          ? `Attending (${rsvp.partySize})`
                          : rsvp.status === "maybe"
                            ? "Maybe attending"
                            : "Not attending"}
                    </span>
                    {rsvp.category && (
                      <span className="ml-2 rounded bg-neutral-100 px-2 py-0.5 text-xs capitalize">
                        {rsvp.category}
                      </span>
                    )}
                    {rsvp.familyGroup && (
                      <span className="ml-1 rounded bg-neutral-100 px-2 py-0.5 text-xs">
                        {rsvp.familyGroup}
                      </span>
                    )}
                    {rsvp.guestLimit && (
                      <span className="ml-1 text-xs opacity-60">Limit: {rsvp.guestLimit}</span>
                    )}
                    {rsvp.qrToken && (
                      <span className="ml-2 rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs">
                        {rsvp.qrToken}
                      </span>
                    )}
                    {rsvp.message && <p className="mt-0.5 text-xs opacity-75">{rsvp.message}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {eventUrl && !rsvp.blocked && (
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`Hi ${rsvp.guestName}, you're invited to ${event.title}! RSVP here: ${eventUrl}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md border px-2.5 py-1.5 text-xs font-medium"
                      >
                        Invite
                      </a>
                    )}
                    {rsvp.attending && !rsvp.blocked && (
                      <button
                        type="button"
                        onClick={() => void handleToggleCheckIn(rsvp.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium ${
                          rsvp.checkedInAt
                            ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                            : ""
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {rsvp.checkedInAt ? "Checked in" : "Check in"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        void handleGuestAction(rsvp.id, rsvp.blocked ? "unblock" : "block")
                      }
                      className="rounded-md border px-2.5 py-1.5 text-xs"
                    >
                      {rsvp.blocked ? "Unblock" : "Block"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleGuestAction(rsvp.id, "remove")}
                      className="rounded-md border px-2.5 py-1.5 text-xs text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            {event.rsvps.length === 0 && (
              <p className="event-empty-copy">
                No RSVPs yet. Share your event link or WhatsApp invite to start collecting
                responses.
              </p>
            )}
          </div>
        </section>
      </section>
    </StoreLayout>
  );
}
