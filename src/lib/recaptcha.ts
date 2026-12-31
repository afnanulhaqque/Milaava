import { createServerFn } from "@tanstack/react-start";

const RECAPTCHA_SECRET_PLACEHOLDER = "YOUR_RECAPTCHA_SECRET_KEY";
const SITEVERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

export interface RecaptchaVerifyResult {
  success: boolean;
  error?: string;
}

export const verifyRecaptchaToken = createServerFn({ method: "POST" })
  .validator((data: { token: string }) => data)
  .handler(async ({ data }): Promise<RecaptchaVerifyResult> => {
    const secret = process.env["RECAPTCHA_SECRET_KEY"]?.trim() || RECAPTCHA_SECRET_PLACEHOLDER;

    if (!secret || secret === RECAPTCHA_SECRET_PLACEHOLDER) {
      return {
        success: false,
        error: "reCAPTCHA secret key is not configured on the server (RECAPTCHA_SECRET_KEY).",
      };
    }

    const token = data.token?.trim();
    if (!token) {
      return { success: false, error: "Please complete the reCAPTCHA verification." };
    }

    const body = new URLSearchParams({
      secret,
      response: token,
    });

    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!response.ok) {
      return { success: false, error: "Unable to verify reCAPTCHA with Google." };
    }

    const result = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!result.success) {
      return {
        success: false,
        error: "reCAPTCHA verification failed. Please try again.",
      };
    }

    return { success: true };
  });
