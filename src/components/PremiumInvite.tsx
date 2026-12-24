import { useEffect, useRef, useState } from "react";
import "./premium-invite.css";

export type InviteData = {
  couple: [string, string];
  parents: [string, string];
  date: string; // ISO with offset
  venue: string;
  address: string;
  timeline: [string, string][];
  dressCode: string;
  phone: string;
  // Add your own licensed artwork here. Plain colours show until you do.
  images?: { envelope?: string; hero?: string; venue?: string; closing?: string };
  music?: string;
};

const bg = (url?: string) => (url ? { backgroundImage: `url(${url})` } : undefined);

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
          <b>{value}</b>
          {label}
        </div>
      ))}
    </div>
  );
}

function Scratch({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#7f9a7e";
    ctx.fillRect(0, 0, 260, 230);
    ctx.globalCompositeOperation = "destination-out";
  }, []);
  let strokes = 0;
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
              ctx.arc(e.clientX - box.left, e.clientY - box.top, 26, 0, Math.PI * 2);
              ctx.fill();
              if (++strokes > 40) setDone(true);
            }}
          />
        )}
      </div>
      {!done && (
        <button type="button" className="pi-link" onClick={() => setDone(true)}>
          Show the date
        </button>
      )}
    </>
  );
}

function saveDate(data: InviteData) {
  const stamp = new Date(data.date).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Milaava//Invite//EN",
    "BEGIN:VEVENT",
    `UID:${stamp}@milaava`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${stamp}`,
    `SUMMARY:${data.couple.join(" & ")} wedding`,
    `LOCATION:${data.venue}\\, ${data.address.replaceAll(",", "\\,")}`,
    "END:VEVENT",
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
  const names = data.couple.join(" & ");
  const day = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "Asia/Karachi",
  }).format(new Date(data.date));
  const place = encodeURIComponent(`${data.venue}, ${data.address}`);

  function toggleMusic() {
    if (!audio.current) return;
    if (audio.current.paused) void audio.current.play();
    else audio.current.pause();
  }

  function open() {
    setStage("opening");
    void audio.current?.play();
    setTimeout(() => setStage("open"), 1200);
  }

  return (
    <main className="pi">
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
        >
          <span className="pi-seal">
            {data.couple[0][0]}
            {data.couple[1][0]}
          </span>
          <span className="pi-tap">Tap to open</span>
        </button>
      ) : (
        <>
          <header className="pi-hero" style={bg(data.images?.hero)}>
            <p>The wedding of</p>
            <h1>{names}</h1>
            <p>{day}</p>
          </header>
          <section className="pi-sage">
            <h2>Countdown</h2>
            <Countdown date={data.date} />
          </section>
          <section>
            <div className="pi-frame">
              <p lang="ar" dir="rtl" className="pi-arabic">
                بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <h3>{data.couple[0]}</h3>
              <small>{data.parents[0]}</small>
              <p>&amp;</p>
              <h3>{data.couple[1]}</h3>
              <small>{data.parents[1]}</small>
              <p>invite you to their wedding on {day}</p>
            </div>
          </section>
          <section className="pi-mist">
            <h2>Venue</h2>
            {data.images?.venue && <img src={data.images.venue} alt={data.venue} />}
            <h3>{data.venue}</h3>
            <p>{data.address}</p>
            <iframe
              title="Venue map"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${place}&output=embed`}
            />
            <a
              className="pi-link"
              href={`https://www.google.com/maps/search/?api=1&query=${place}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in Maps
            </a>
          </section>
          <section>
            <h2>Scratch to reveal</h2>
            <Scratch text={day} />
            <button type="button" className="pi-button" onClick={() => saveDate(data)}>
              Save the date
            </button>
          </section>
          <section>
            <h2>The day</h2>
            <ol className="pi-timeline">
              {data.timeline.map(([time, what]) => (
                <li key={time}>
                  <time>{time}</time>
                  {what}
                </li>
              ))}
            </ol>
            <h2>Dress code</h2>
            <p>{data.dressCode}</p>
            <h2>Need anything?</h2>
            <a className="pi-link" href={`tel:${data.phone.replaceAll(" ", "")}`}>
              {data.phone}
            </a>
          </section>
          <footer className="pi-hero pi-end" style={bg(data.images?.closing)}>
            <h2>We can't wait to celebrate with you</h2>
            <p>{names}</p>
            <small>Made with Milaava</small>
          </footer>
          {data.music && (
            <button type="button" className="pi-music" onClick={toggleMusic}>
              {playing ? "Pause" : "Play"}
            </button>
          )}
        </>
      )}
    </main>
  );
}
