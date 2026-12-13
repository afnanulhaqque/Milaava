import { describe, expect, it } from "vitest";
import {
  LAUNCH_CITIES,
  PAKISTAN_PAYMENT_METHODS,
  TARGET_AUDIENCE_SEGMENTS,
  buildWhatsAppShareUrl,
  formatPakistaniAddress,
  formatPakistaniDate,
  formatPakistaniTime,
  formatPkr,
  isValidPakistaniPhone,
  normalizePakistaniPhone,
} from "@/lib/pakistan";

describe("Pakistan launch & localization helpers", () => {
  it("defines launch cities and target audience segments", () => {
    expect(LAUNCH_CITIES).toEqual(["Islamabad", "Rawalpindi", "Lahore", "Karachi"]);
    expect(TARGET_AUDIENCE_SEGMENTS.length).toBe(7);
    expect(PAKISTAN_PAYMENT_METHODS.map((m) => m.id)).toContain("jazzcash");
    expect(PAKISTAN_PAYMENT_METHODS.map((m) => m.id)).toContain("easypaisa");
    expect(PAKISTAN_PAYMENT_METHODS.map((m) => m.id)).toContain("raast");
  });

  it("normalizes and validates Pakistani phone numbers", () => {
    expect(normalizePakistaniPhone("0300-1234567")).toBe("+923001234567");
    expect(normalizePakistaniPhone("+92 321 7654321")).toBe("+923217654321");
    expect(isValidPakistaniPhone("03001234567")).toBe(true);
    expect(isValidPakistaniPhone("12345")).toBe(false);
  });

  it("formats PKR pricing and WhatsApp share URLs", () => {
    expect(formatPkr(2499)).toBe("PKR 2,499");
    expect(buildWhatsAppShareUrl("You are invited!", "03001234567")).toBe(
      "https://wa.me/923001234567?text=You%20are%20invited!",
    );
  });

  it("formats Pakistani date, time, and address", () => {
    const sample = "2026-12-20T14:30:00.000Z";
    expect(formatPakistaniDate(sample)).toMatch(/20\/12\/2026/);
    expect(formatPakistaniTime(sample)).toMatch(/7:30/i);
    expect(
      formatPakistaniAddress({
        venue: "Serena Hotel",
        sectorOrPhase: "G-5/1",
        city: "Islamabad",
      }),
    ).toBe("Serena Hotel, G-5/1, Islamabad, Pakistan");
  });
});
