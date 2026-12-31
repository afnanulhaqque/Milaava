import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

const CONSENT_KEY = "milaava-cookie-consent";
const CLARITY_ID = "101um43e5hg";
const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

function loadGoogleAnalytics() {
  if (typeof window === "undefined") return;
  if (!GA_MEASUREMENT_ID) return;
  if (document.getElementById("milaava-ga-script")) return;

  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer?.push(args);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });

  const script = document.createElement("script");
  script.id = "milaava-ga-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

function loadAnalytics() {
  loadClarity();
  loadGoogleAnalytics();
}

function loadClarity() {
  if (typeof window === "undefined") return;
  if (document.getElementById("milaava-clarity-script")) return;
  const w = window as unknown as Record<string, unknown>;
  const clarityFn =
    (w.clarity as ((...args: unknown[]) => void) & { q?: unknown[] }) ||
    function (...args: unknown[]) {
      (clarityFn.q = clarityFn.q || []).push(args);
    };
  w.clarity = clarityFn;
  const script = document.createElement("script");
  script.id = "milaava-clarity-script";
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_ID}?ref=bwt`;
  document.head.appendChild(script);
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved === "accepted") {
        loadAnalytics();
      } else if (saved !== "declined") {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  function handleAccept() {
    try {
      localStorage.setItem(CONSENT_KEY, "accepted");
    } catch {
      // Ignore storage errors
    }
    loadAnalytics();
    setVisible(false);
  }

  function handleDecline() {
    try {
      localStorage.setItem(CONSENT_KEY, "declined");
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xl md:p-5"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-xs leading-relaxed text-[var(--muted-foreground)] md:text-sm">
          We use essential storage to keep Milaava working and optional analytics cookies
          (Google Analytics &amp; Microsoft Clarity) to improve our site. Read our{" "}
          <Link to="/privacy" className="font-medium text-[var(--primary)] underline">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={handleDecline} className="secondary-button text-xs">
            Decline
          </button>
          <button type="button" onClick={handleAccept} className="primary-button text-xs">
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
