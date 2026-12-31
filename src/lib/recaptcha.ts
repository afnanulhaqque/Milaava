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

export async function getRecaptchaToken(action: string): Promise<string | null> {
  if (typeof window === "undefined" || !RECAPTCHA_SITE_KEY || !window.grecaptcha?.enterprise) {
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
