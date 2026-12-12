import { describe, expect, it } from "vitest";

import { eventCategories } from "@/data/event-categories";
import { createCalendarFile, createGoogleMapsUrl } from "@/lib/invitation";

describe("invitation helpers", () => {
  it("includes all 10 supplied main event categories", () => {
    expect(eventCategories).toHaveLength(10);
    expect(eventCategories.map((category) => category.name)).toEqual([
      "Wedding",
      "Religious",
      "Birthday",
      "Family",
      "Anniversary",
      "Baby",
      "Graduation",
      "House Events",
      "Parties",
      "Other",
    ]);
  });

  it("contains every supplied event under its main category", () => {
    expect(eventCategories.map(({ name, events }) => [name, events])).toEqual([
      [
        "Wedding",
        ["Engagement", "Mayun", "Mehndi", "Baraat", "Rukhsati", "Walima"],
      ],
      [
        "Religious",
        ["Nikkah", "Aqiqah", "Milad", "Quran Khwani", "Eid"],
      ],
      [
        "Birthday",
        ["Kids", "Adults", "Milestone"],
      ],
      [
        "Family",
        ["Reunion", "Dinner", "Get Together"],
      ],
      [
        "Anniversary",
        ["Wedding", "Silver Jubilee", "Golden Jubilee"],
      ],
      [
        "Baby",
        ["Baby Shower", "Gender Reveal", "Welcome Baby"],
      ],
      [
        "Graduation",
        ["School", "University", "Convocation"],
      ],
      [
        "House Events",
        ["Housewarming", "New Home"],
      ],
      [
        "Parties",
        ["Bridal Shower", "Farewell", "Theme Party"],
      ],
      ["Other", ["Custom Occasions"]],
    ]);
  });

  it("keeps the requested Mehndi, Nikkah, and Walima invitation options", () => {
    const weddingEvents = eventCategories[0]?.events;
    const religiousEvents = eventCategories.find((category) => category.name === "Religious")?.events;
    expect(weddingEvents).toContain("Mehndi");
    expect(weddingEvents).toContain("Walima");
    expect(religiousEvents).toContain("Nikkah");
  });

  it("creates a direct Google Maps search link for the entered venue", () => {
    expect(createGoogleMapsUrl("Royal Palm", "Lahore, Pakistan")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Royal%20Palm%2C%20Lahore%2C%20Pakistan",
    );
  });

  it("creates a calendar file containing the invitation date, venue, and special characters", () => {
    const calendar = createCalendarFile({
      title: "Ayesha & Hamza, Mehndi",
      start: "2027-10-22T18:00",
      end: "2027-10-22T23:00",
      venue: "The Garden; Lahore",
      address: "Canal Road, Lahore",
    });

    expect(calendar).toContain("SUMMARY:Ayesha & Hamza\\, Mehndi");
    expect(calendar).toContain("DTSTART:20271022T180000");
    expect(calendar).toContain("DTEND:20271022T230000");
    expect(calendar).toContain("LOCATION:The Garden\\; Lahore\\, Canal Road\\, Lahore");
  });
});
