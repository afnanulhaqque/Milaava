export const RECAPTCHA_SITE_KEY =
  (import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined) || "";

declare global {
  interface Window {
    grecaptcha?: {
      enterprise?: {
        ready: (callback: () => void) => void;
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
      };
      ready?: (callback: () => void) => void;
      execute?: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

let recaptchaLoadPromise: Promise<void> | null = null;

export function loadRecaptchaScript(): Promise<void> {
  if (typeof window === "undefined" || !RECAPTCHA_SITE_KEY) {
    return Promise.resolve();
  }
  if (window.grecaptcha?.enterprise) {
    return Promise.resolve();
  }
  if (recaptchaLoadPromise) {
    return recaptchaLoadPromise;
  }

  recaptchaLoadPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-milaava-recaptcha="true"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => resolve(), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.defer = true;
    script.dataset["milaavaRecaptcha"] = "true";
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });

  return recaptchaLoadPromise;
}

export async function getRecaptchaToken(action: string): Promise<string | null> {
  if (typeof window === "undefined" || !RECAPTCHA_SITE_KEY) {
    return null;
  }

  if (!window.grecaptcha?.enterprise) {
    await loadRecaptchaScript();
  }

  if (!window.grecaptcha?.enterprise) {
    return null;
  }

  return new Promise((resolve) => {
    window.grecaptcha!.enterprise!.ready(() => {
      window
        .grecaptcha!.enterprise!.execute(RECAPTCHA_SITE_KEY, { action })
        .then(resolve)
        .catch(() => resolve(null));
    });
  });
}

export async function verifyRecaptchaToken(
  token: string,
  action: string,
): Promise<{ ok: boolean; reason?: string; score?: number }> {
  const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) || "";
  if (!apiUrl) {
    return { ok: true };
  }

  const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api/recaptcha/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, action }),
  });

  if (!response.ok) {
    return { ok: false, reason: `HTTP_${response.status}` };
  }

  return (await response.json()) as { ok: boolean; reason?: string; score?: number };
}
