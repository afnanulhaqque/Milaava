import { beforeEach, describe, expect, it } from "vitest";
import { countConfirmedGuests, createEvent, getEvent, listEvents, submitRsvp } from "@/lib/events";

describe("event pages", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates an event with a shareable slug and reads it back", async () => {
    const event = await createEvent({
      category: "Wedding · Mehndi",
      title: "Ayesha & Hamza's Mehndi",
      start: "2027-10-22T18:00",
      end: "2027-10-22T23:00",
      venue: "The Garden Courtyard",
      address: "Lahore",
      description: "",
      capacity: 100,
    });

    expect(event.slug).toMatch(/^ayesha-hamza-s-mehndi/);
    expect(await getEvent(event.slug)).toEqual(event);
    expect(await listEvents()).toEqual([event]);
  });

  it("counts confirmed seats and prevents RSVPs beyond the event capacity", async () => {
    const event = await createEvent({
      category: "Birthday · Adults",
      title: "Birthday dinner",
      start: "2027-10-22T18:00",
      end: "2027-10-22T23:00",
      venue: "Garden",
      address: "Lahore",
      description: "",
      capacity: 2,
    });
    const updated = await submitRsvp(event.slug, {
      guestName: "Amina",
      attending: true,
      partySize: 2,
      message: "",
    });

    expect(countConfirmedGuests(updated)).toBe(2);
    await expect(
      submitRsvp(event.slug, {
        guestName: "Sara",
        attending: true,
        partySize: 1,
        message: "",
      }),
    ).rejects.toThrow("There are not enough places left");
  });
});
