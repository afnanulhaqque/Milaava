import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      render: (
        container: HTMLElement,
        parameters: {
          sitekey: string;
          theme?: "light" | "dark";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => number;
      reset: (widgetId?: number) => void;
    };
  }
}

export const RECAPTCHA_SITE_KEY_PLACEHOLDER = "YOUR_RECAPTCHA_SITE_KEY";

const RECAPTCHA_SCRIPT_ID = "google-recaptcha-script";
const RECAPTCHA_SCRIPT_SRC = "https://www.google.com/recaptcha/api.js?render=explicit";

function loadRecaptchaScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.grecaptcha?.render) return Promise.resolve();

  const existing = document.getElementById(RECAPTCHA_SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load reCAPTCHA.")), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = RECAPTCHA_SCRIPT_ID;
    script.src = RECAPTCHA_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google reCAPTCHA script."));
    document.head.appendChild(script);
  });
}

export function getRecaptchaSiteKey(): string {
  const fromEnv = (import.meta.env["VITE_RECAPTCHA_SITE_KEY"] as string | undefined)?.trim();
  return fromEnv || RECAPTCHA_SITE_KEY_PLACEHOLDER;
}

export function isRecaptchaConfigured(): boolean {
  const key = getRecaptchaSiteKey();
  return Boolean(key && key !== RECAPTCHA_SITE_KEY_PLACEHOLDER);
}

interface RecaptchaWidgetProps {
  onVerify: (token: string) => void;
  onExpire: () => void;
  resetSignal?: number;
}

export function RecaptchaWidget({ onVerify, onExpire, resetSignal = 0 }: RecaptchaWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const siteKey = getRecaptchaSiteKey();
  const configured = isRecaptchaConfigured();

  useEffect(() => {
    if (!configured || !containerRef.current) return;

    let cancelled = false;
    setLoadError(null);

    loadRecaptchaScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.grecaptcha) return;
        window.grecaptcha.ready(() => {
          if (cancelled || !containerRef.current || !window.grecaptcha) return;
          if (widgetIdRef.current !== null) return;

          const isDark = document.documentElement.classList.contains("dark");
          widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
            sitekey: siteKey,
            theme: isDark ? "dark" : "light",
            callback: (token: string) => onVerify(token),
            "expired-callback": () => onExpire(),
            "error-callback": () => {
              onExpire();
              setLoadError("reCAPTCHA encountered an error. Please try again.");
            },
          });
        });
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Could not load reCAPTCHA. Please check your connection.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [configured, siteKey, onVerify, onExpire]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.grecaptcha) {
      window.grecaptcha.reset(widgetIdRef.current);
    }
  }, [resetSignal]);

  if (!configured) {
    return (
      <div
        role="note"
        style={{
          border: "1px dashed var(--border)",
          borderRadius: "0.75rem",
          padding: "0.75rem 1rem",
          fontSize: "0.8rem",
          color: "var(--muted-foreground)",
          background: "var(--muted, rgba(0,0,0,0.03))",
        }}
      >
        Google reCAPTCHA placeholder: set <code>VITE_RECAPTCHA_SITE_KEY</code> in your{" "}
        <code>.env</code> file to display the verification checkbox.
      </div>
    );
  }

  return (
    <div className="recaptcha-container" style={{ marginBlock: "0.25rem" }}>
      <div ref={containerRef} />
      {loadError && (
        <p role="alert" style={{ marginTop: "0.35rem", fontSize: "0.78rem", color: "#b91c1c" }}>
          {loadError}
        </p>
      )}
    </div>
  );
}
