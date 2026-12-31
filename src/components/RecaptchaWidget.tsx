import { useEffect, useRef } from "react";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
      render: (
        container: HTMLElement,
        parameters: {
          sitekey: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => number;
      reset: (widgetId?: number) => void;
    };
  }
}

interface RecaptchaWidgetProps {
  onVerify: (token: string | null) => void;
  resetSignal?: number;
}

export function RecaptchaWidget({ onVerify, resetSignal = 0 }: RecaptchaWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY || typeof window === "undefined") return;

    let cancelled = false;
    let pollTimer: number | undefined;

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.grecaptcha?.render) return;
      if (widgetIdRef.current !== null) return;
      widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
        sitekey: RECAPTCHA_SITE_KEY,
        callback: (token: string) => onVerify(token),
        "expired-callback": () => onVerify(null),
        "error-callback": () => onVerify(null),
      });
    };

    if (window.grecaptcha?.ready) {
      window.grecaptcha.ready(renderWidget);
    } else {
      pollTimer = window.setInterval(() => {
        if (window.grecaptcha?.ready) {
          window.clearInterval(pollTimer);
          window.grecaptcha.ready(renderWidget);
        }
      }, 200);
    }

    return () => {
      cancelled = true;
      if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
      }
    };
  }, [onVerify]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.grecaptcha?.reset) {
      window.grecaptcha.reset(widgetIdRef.current);
      onVerify(null);
    }
  }, [resetSignal, onVerify]);

  if (!RECAPTCHA_SITE_KEY) return null;

  return (
    <div style={{ margin: "0.25rem 0" }}>
      <div ref={containerRef} />
    </div>
  );
}
