import { useEffect, useRef, useState } from "react";
import { CalendarPlus, ChevronDown, Pause, Play } from "lucide-react";
import "./premium-invite.css";

export type InviteTimelineItem = {
  time: string;
  title: string;
  subtitle?: string;
};

export type InviteCalendarEvent = {
  title: string;
  date: string; // ISO with offset
  venue: string;
  address: string;
  description?: string;
};

export type InviteData = {
  couple: [string, string];
  parents: [string, string];
  occasionHeading?: string; // e.g. "The Wedding Of", "Nikah Ceremony Of", "Mehndi Night Of"
  occasionCopy?: string; // e.g. "cordially invite you to join the wedding ceremony on"
  date: string; // ISO with offset
  dateLabel?: string; // Optional multi-day display label (e.g. "February 12, 13 & 14, 2027")
  events?: InviteCalendarEvent[]; // Optional multi-day calendar events
  venue: string;
  address: string;
  timeline: ([string, string] | InviteTimelineItem)[];
  dressCode: string;
  phone: string;
  // Optional licensed artwork. Soft watercolor gradients show until supplied.
  images?: {
    envelope?: string;
    hero?: string;
    venue?: string;
    coupleIllustration?: string;
    closing?: string;
  };
  music?: string;
};

const bg = (url?: string) =>
  url
    ? {
        backgroundImage: `url(${url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }
    : undefined;

function CornerFlourish({ className }: { className: string }) {
  return (
    <svg className={`pi-corner ${className}`} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M2 22V10C2 5.58 5.58 2 10 2h12" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M8 14c4-5 10-4 12 0 1 2-1 5-3 4-2-1-2-4 0-5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
    </svg>
  );
}

function LeafSeal() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M18 52c8-11 19-24 29-40"
        stroke="#e6d089"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M27 38c-6-1-9-6-9-11 5 1 9 4 9 11ZM34 29c-5-2-7-7-6-12 5 2 8 6 6 12ZM31 40c5 1 10-1 13-5-5-2-10-1-13 5ZM39 30c5 0 9-3 11-8-5-1-9 2-11 8Z"
        fill="#d7bd70"
        stroke="#9a8239"
        strokeWidth="0.9"
      />
    </svg>
  );
}

function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = now === null ? 0 : Math.max(0, Math.floor((Date.parse(date) - now) / 1000));
  const parts = [
    ["Days", Math.floor(left / 86400)],
    ["Hours", Math.floor(left / 3600) % 24],
    ["Minutes", Math.floor(left / 60) % 60],
    ["Seconds", left % 60],
  ] as const;
  return (
    <div className="pi-count">
      {parts.map(([label, value]) => (
        <div key={label}>
          <b>{String(value).padStart(2, "0")}</b>
          {label}
        </div>
      ))}
    </div>
  );
}

function Scratch({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const grad = ctx.createRadialGradient(110, 90, 10, 130, 115, 160);
    grad.addColorStop(0, "#b8cbb5");
    grad.addColorStop(0.55, "#7f9a82");
    grad.addColorStop(1, "#4e6b54");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 260, 230);
    // Subtle glitter speckles
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * 260;
      const y = Math.random() * 230;
      const r = Math.random() * 1.4;
      ctx.fillStyle =
        i % 3 === 0 ? "rgba(255,255,245,0.6)" : "rgba(210,228,208,0.35)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "destination-out";
  }, []);

  return (
    <>
      <div className="pi-heart">
        <strong>{text}</strong>
        {!done && (
          <canvas
            ref={ref}
            width={260}
            height={230}
            onPointerMove={(e) => {
              const ctx = e.currentTarget.getContext("2d");
              if (!ctx || (e.pointerType === "mouse" && !e.buttons)) return;
              const box = e.currentTarget.getBoundingClientRect();
              ctx.beginPath();
              ctx.arc(e.clientX - box.left, e.clientY - box.top, 28, 0, Math.PI * 2);
              ctx.fill();
              strokes.current += 1;
              if (strokes.current > 36) setDone(true);
            }}
          />
        )}
      </div>
      {!done && (
        <div>
          <button type="button" className="pi-link" onClick={() => setDone(true)}>
            Tap to reveal date
          </button>
        </div>
      )}
    </>
  );
}

function isSafariBrowser() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isSafari = /Safari/i.test(ua);
  const isOtherBrowser = /Chrome|CriOS|FxiOS|Edg|EdgiOS|OPR|Opera|Android/i.test(ua);
  return isSafari && !isOtherBrowser;
}

function toCalendarStamp(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function openGoogleCalendar(data: InviteData) {
  const firstEvent = data.events && data.events.length > 0 ? data.events[0] : null;
  const startIso = firstEvent ? firstEvent.date : data.date;
  const startDate = new Date(startIso);
  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

  const title = firstEvent
    ? `${data.couple.join(" & ")} — ${firstEvent.title}`
    : `${data.couple.join(" & ")} wedding`;
  const location = firstEvent
    ? `${firstEvent.venue}, ${firstEvent.address}`
    : `${data.venue}, ${data.address}`;
  const details =
    data.events && data.events.length > 1
      ? data.events
          .map((ev) => `${ev.title} (${ev.venue}, ${ev.address})${ev.description ? ` — ${ev.description}` : ""}`)
          .join("\n")
      : firstEvent?.description || "";

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${toCalendarStamp(startDate.toISOString())}/${toCalendarStamp(endDate.toISOString())}`,
    location,
    ...(details ? { details } : {}),
  });

  window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, "_blank", "noopener,noreferrer");
}

function saveDate(data: InviteData) {
  if (!isSafariBrowser()) {
    openGoogleCalendar(data);
    return;
  }

  const esc = (s: string) => s.replaceAll(",", "\\,");
  const nowStamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const toStamp = (iso: string) => toCalendarStamp(iso);

  const eventBlocks =
    data.events && data.events.length > 0
      ? data.events.flatMap((ev, idx) => [
          "BEGIN:VEVENT",
          `UID:${toStamp(ev.date)}-${idx}@milaava`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART:${toStamp(ev.date)}`,
          `SUMMARY:${esc(`${data.couple.join(" & ")} — ${ev.title}`)}`,
          `LOCATION:${esc(`${ev.venue}, ${ev.address}`)}`,
          ...(ev.description ? [`DESCRIPTION:${esc(ev.description)}`] : []),
          "END:VEVENT",
        ])
      : [
          "BEGIN:VEVENT",
          `UID:${toStamp(data.date)}@milaava`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART:${toStamp(data.date)}`,
          `SUMMARY:${esc(`${data.couple.join(" & ")} wedding`)}`,
          `LOCATION:${esc(`${data.venue}, ${data.address}`)}`,
          "END:VEVENT",
        ];

  const file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Milaava//Invite//EN",
    ...eventBlocks,
    "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  link.download = "save-the-date.ics";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function PremiumInvite({ data }: { data: InviteData }) {
  const [stage, setStage] = useState<"sealed" | "opening" | "open">("sealed");
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const eventDate = new Date(data.date);
  const day = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(eventDate);

  const dayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Karachi",
  })
    .format(eventDate)
    .toUpperCase();

  const place = encodeURIComponent(`${data.venue}, ${data.address}`);

  function toggleMusic() {
    if (!audio.current) return;
    if (audio.current.paused) void audio.current.play();
    else audio.current.pause();
  }

  function open() {
    setStage("opening");
    void audio.current?.play();
    setTimeout(() => setStage("open"), 1100);
  }

  return (
    <main className={stage !== "open" ? "pi pi-locked" : "pi"}>
      {data.music && (
        <audio
          ref={audio}
          src={data.music}
          loop
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}

      {stage !== "open" ? (
        <button
          type="button"
          className={`pi-envelope ${stage}`}
          style={bg(data.images?.envelope)}
          onClick={open}
          aria-label="Open wedding invitation"
        >
          <span className="pi-ripple" />
          <span className="pi-ripple pi-ripple-2" />
          <span className="pi-seal">
            <LeafSeal />
          </span>
          <span className="pi-tap">Tap to open</span>
        </button>
      ) : (
        <>
          <header className="pi-hero" style={bg(data.images?.hero)}>
            <p className="pi-hero-eyebrow">{data.occasionHeading || "The Wedding Of"}</p>
            <h1 className="pi-hero-names">
              <span>{data.couple[0]}</span>
              <span className="pi-amp">&amp;</span>
              <span>{data.couple[1]}</span>
            </h1>
            <p className="pi-hero-date">{data.dateLabel ?? day}</p>
            <div className="pi-scroll-cue" aria-hidden="true">
              <span>Scroll</span>
              <ChevronDown size={16} />
            </div>
          </header>

          <section className="pi-sage">
            <h2>Countdown</h2>
            <Countdown date={data.date} />
          </section>

          <section className="pi-invite-sec">
            <div className="pi-frame">
              <CornerFlourish className="tl" />
              <CornerFlourish className="tr" />
              <CornerFlourish className="bl" />
              <CornerFlourish className="br" />
              <p lang="ar" dir="rtl" className="pi-arabic">
                بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <p className="pi-blessing">With Allah&apos;s Blessings</p>
              <h3>{data.couple[0]}</h3>
              <small className="pi-parent">{data.parents[0]}</small>
              <p className="pi-frame-amp">&amp;</p>
              <h3>{data.couple[1]}</h3>
              <small className="pi-parent">{data.parents[1]}</small>
              <p className="pi-invite-copy">
                {data.occasionCopy || "cordially invite you to join the wedding ceremony on"}
              </p>
              <p className="pi-invite-date">{data.dateLabel ?? day}</p>
            </div>
          </section>

          <section className="pi-mist">
            <div className="pi-venue-card">
              {data.images?.venue && (
                <img className="pi-venue-img" src={data.images.venue} alt={data.venue} />
              )}
              <h3>{data.venue}</h3>
              <p className="pi-venue-addr">{data.address}</p>
              <div className="pi-map-wrap">
                <iframe
                  title="Venue map"
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${place}&output=embed`}
                />
                <a
                  className="pi-map-btn"
                  href={`https://www.google.com/maps/search/?api=1&query=${place}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Maps ↗
                </a>
              </div>
            </div>
          </section>

          <section className="pi-scratch-sec">
            <h2>Scratch to Reveal</h2>
            <div className="pi-divider" aria-hidden="true">
              ♥
            </div>
            <Scratch text={day} />
            <div>
              <button type="button" className="pi-button" onClick={() => saveDate(data)}>
                <CalendarPlus size={16} />
                Save the Date
              </button>
            </div>
          </section>

          <section className="pi-timeline-sec">
            <p className="pi-date-label">{dayLabel}</p>
            <ol className="pi-timeline">
              {data.timeline.map((item) => {
                const time = Array.isArray(item) ? item[0] : item.time;
                const title = Array.isArray(item) ? item[1] : item.title;
                const subtitle = Array.isArray(item) ? undefined : item.subtitle;
                return (
                  <li key={`${time}-${title}`}>
                    <time>{time}</time>
                    <span className="pi-tl-track">
                      <span className="pi-tl-dot" />
                    </span>
                    <div className="pi-tl-body">
                      <strong>{title}</strong>
                      {subtitle && <span>{subtitle}</span>}
                    </div>
                  </li>
                );
              })}
            </ol>
            {data.images?.coupleIllustration && (
              <img
                src={data.images.coupleIllustration}
                alt={data.couple.join(" & ")}
                style={{ width: "68%", margin: "0 auto 1.5rem", display: "block" }}
              />
            )}
            <div className="pi-details-block">
              <h2>Dress Code</h2>
              <p>{data.dressCode}</p>
            </div>
            <div className="pi-details-block">
              <h2>Need Anything?</h2>
              <a className="pi-link" href={`tel:${data.phone.replaceAll(" ", "")}`}>
                {data.phone}
              </a>
            </div>
          </section>

          <footer className="pi-hero pi-end" style={bg(data.images?.closing)}>
            <span className="pi-petal" style={{ left: "16%", animationDelay: "0s" }} />
            <span className="pi-petal" style={{ left: "38%", animationDelay: "1.8s" }} />
            <span className="pi-petal" style={{ left: "62%", animationDelay: "3.1s" }} />
            <span className="pi-petal" style={{ left: "80%", animationDelay: "4.6s" }} />
            <h2>We can&apos;t wait to celebrate with you!</h2>
            <p className="pi-end-names">{data.couple.join(" & ")}</p>
            <div className="pi-footer-brand">Made with Milaava</div>
          </footer>

          {data.music && (
            <button
              type="button"
              className="pi-music"
              onClick={toggleMusic}
              aria-label={playing ? "Pause music" : "Play music"}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          )}
        </>
      )}
    </main>
  );
}
