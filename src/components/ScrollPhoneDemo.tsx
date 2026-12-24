import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarHeart, MapPin, MessageCircle, Sparkles } from "lucide-react";

type DemoStep = {
  id: string;
  label: string;
  heading: string;
  sub: string;
};

const STEPS: DemoStep[] = [
  {
    id: "begin",
    label: "BEGIN",
    heading: "Designed for every guest's phone.",
    sub: "No PDF zooming or cluttered attachments — just one serene link.",
  },
  {
    id: "unseal",
    label: "UNSEAL",
    heading: "A gentle tap opens the invitation.",
    sub: "Wax-seal envelope animation reveals the couple's monogram and welcome.",
  },
  {
    id: "moments",
    label: "MOMENTS",
    heading: "Timeline, story & scratch-to-reveal date.",
    sub: "Guests discover the schedule, countdown and celebration highlights as they scroll.",
  },
  {
    id: "essentials",
    label: "ESSENTIALS",
    heading: "Venue map, dua and dress code together.",
    sub: "Directions, attire notes and blessings live neatly inside the same card.",
  },
  {
    id: "share",
    label: "SHARE",
    heading: "Ready to forward on WhatsApp.",
    sub: "One personal link for unlimited family and friends, updated anytime.",
  },
];

export function ScrollPhoneDemo() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
      const idx = Math.min(STEPS.length - 1, Math.floor(clamped * STEPS.length));
      setActiveIndex(idx);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  function jumpToStep(index: number) {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) {
      setActiveIndex(index);
      setProgress(index / (STEPS.length - 1));
      return;
    }
    const targetTop =
      window.scrollY + el.getBoundingClientRect().top + (index / (STEPS.length - 1)) * scrollable;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  }

  const current = (STEPS[activeIndex] ?? STEPS[0])!;

  return (
    <section
      ref={sectionRef}
      className="spd-section"
      aria-label="Interactive invitation scroll walkthrough"
    >
      <div className="spd-sticky page-width">
        <div className="spd-copy">
          <div className="spd-copy-inner" key={current.id}>
            <p className="spd-kicker">{current.label}</p>
            <h2 className="spd-heading">{current.heading}</h2>
            <p className="spd-sub">{current.sub}</p>
          </div>
          <div className="spd-actions">
            <Link to="/demo/premium" className="spd-link">
              Open live demo <ArrowRight />
            </Link>
          </div>
        </div>

        <div className="spd-stage">
          <div className="spd-phone" role="img" aria-label={`Phone preview: ${current.heading}`}>
            <div className="spd-notch" aria-hidden="true" />
            <div className="spd-screen">
              {/* Slide 0: Closed Envelope */}
              <div className={`spd-slide ${activeIndex === 0 ? "is-active" : ""}`}>
                <img src="/images/sage-garden/envelope.jpg" alt="Closed sage envelope" />
                <div className="spd-slide-scrim" />
                <div className="spd-envelope-ui">
                  <span className="spd-wax-seal">S&amp;H</span>
                  <small>Tap to open</small>
                </div>
              </div>

              {/* Slide 1: Hero Reveal */}
              <div className={`spd-slide ${activeIndex === 1 ? "is-active" : ""}`}>
                <img src="/images/sage-garden/hero.jpg" alt="Wedding invitation cover" />
                <div className="spd-slide-scrim is-dark" />
                <div className="spd-hero-ui">
                  <span className="spd-mini-kicker">THE WEDDING OF</span>
                  <strong>
                    Saad <em>&amp;</em> Hira
                  </strong>
                  <small>January 23, 2027 · Lahore</small>
                  <div className="spd-countdown">
                    <span>
                      <b>28</b>
                      <i>Days</i>
                    </span>
                    <span>
                      <b>14</b>
                      <i>Hrs</i>
                    </span>
                    <span>
                      <b>36</b>
                      <i>Min</i>
                    </span>
                  </div>
                </div>
              </div>

              {/* Slide 2: Timeline & Scratch Date */}
              <div className={`spd-slide spd-slide-ivory ${activeIndex === 2 ? "is-active" : ""}`}>
                <div className="spd-card-ui">
                  <span className="spd-chip">
                    <Sparkles /> Save the Date
                  </span>
                  <div className="spd-scratch-heart">
                    <CalendarHeart />
                    <strong>23 Jan 2027</strong>
                    <small>Saturday · 4:00 PM</small>
                  </div>
                  <div className="spd-timeline">
                    <div>
                      <b>3:30 PM</b>
                      <span>Guest Arrival</span>
                    </div>
                    <div>
                      <b>4:00 PM</b>
                      <span>Nikah Ceremony</span>
                    </div>
                    <div>
                      <b>7:00 PM</b>
                      <span>Walima Dinner</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide 3: Venue & Dress Code */}
              <div className={`spd-slide ${activeIndex === 3 ? "is-active" : ""}`}>
                <img src="/images/sage-garden/venue.jpg" alt="Jannat Gardens venue" />
                <div className="spd-slide-scrim is-dark" />
                <div className="spd-venue-ui">
                  <span className="spd-chip is-light">
                    <MapPin /> Venue
                  </span>
                  <strong>Jannat Gardens</strong>
                  <p>Canal Road, Lahore</p>
                  <div className="spd-dress-box">
                    <small>DRESS CODE</small>
                    <span>Soft sage, ivory or pastel formal</span>
                  </div>
                </div>
              </div>

              {/* Slide 4: WhatsApp Share */}
              <div className={`spd-slide ${activeIndex === 4 ? "is-active" : ""}`}>
                <img src="/images/sage-garden/closing.jpg" alt="Invitation closing card" />
                <div className="spd-slide-scrim is-dark" />
                <div className="spd-share-ui">
                  <span className="spd-mini-kicker">ALL SET</span>
                  <strong>Share in one tap</strong>
                  <p>Send your personalised Milaava link directly to family &amp; guests.</p>
                  <span className="spd-whatsapp-pill">
                    <MessageCircle /> Send on WhatsApp
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="spd-progress-wrap">
          <div className="spd-track" aria-hidden="true">
            <div
              className="spd-track-fill"
              style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
            />
          </div>
          <div className="spd-dots" role="tablist" aria-label="Demo steps">
            {STEPS.map((step, i) => (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Step ${i + 1}: ${step.label}`}
                className={`spd-dot ${i === activeIndex ? "is-active" : ""}`}
                onClick={() => jumpToStep(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
