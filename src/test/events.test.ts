import { beforeEach, describe, expect, it } from "vitest";
import {
  addEventPhoto,
  addEventTask,
  countConfirmedGuests,
  createEvent,
  getEvent,
  listEvents,
  publishEvent,
  submitPollVote,
  submitRsvp,
  toggleEventTask,
} from "@/lib/events";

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
      packageSlug: "essential-event",
      packagePriceCents: 99900,
      packageActiveUntil: "2027-11-21T18:00:00.000Z",
      mapUrl: "https://maps.google.com/?q=lahore",
      visibility: "unlisted",
      functions: [
        {
          id: "mehndi",
          title: "Mehndi",
          start: "2027-10-22T18:00:00.000Z",
          end: "2027-10-22T23:00:00.000Z",
          venue: "The Garden Courtyard",
        },
      ],
    });

    expect(event.slug).toMatch(/^ayesha-hamza-s-mehndi/);
    expect(event.mapUrl).toBe("https://maps.google.com/?q=lahore");
    expect(event.visibility).toBe("unlisted");
    expect(event.functions).toHaveLength(1);
    expect(await getEvent(event.slug)).toEqual(event);
    expect(await listEvents()).toEqual([event]);
  });

  it("keeps drafts off the public event page until they are published", async () => {
    const draft = await createEvent({
      category: "Wedding · Walima",
      title: "Ayesha and Ali's Walima",
      start: "2027-10-22T18:00",
      end: "2027-10-22T23:00",
      venue: "Garden",
      address: "Lahore",
      description: "",
      capacity: 100,
      packageSlug: "family-celebration",
      packagePriceCents: 249900,
      packageActiveUntil: "2028-01-20T18:00:00.000Z",
      status: "draft",
    });

    expect(draft.status).toBe("draft");
    expect(await getEvent(draft.slug)).toBeNull();
    expect(await listEvents()).toContainEqual(draft);

    const published = await publishEvent(draft.slug);
    expect(published.status).toBe("published");
    expect(await getEvent(draft.slug)).toEqual(published);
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
      packageSlug: "essential-event",
      packagePriceCents: 99900,
      packageActiveUntil: "2027-11-21T18:00:00.000Z",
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

  it("coordinates a date poll, photos, and shared tasks", async () => {
    const event = await createEvent({
      category: "Family · Reunion",
      title: "Khan family reunion",
      start: "2027-10-22T18:00",
      end: "2027-10-22T23:00",
      venue: "Garden",
      address: "Lahore",
      description: "",
      capacity: 100,
      packageSlug: "family-celebration",
      packagePriceCents: 249900,
      packageActiveUntil: "2028-01-20T18:00:00.000Z",
      pollOptions: [
        { id: crypto.randomUUID(), label: "2027-10-22T18:00", votes: 0 },
        { id: crypto.randomUUID(), label: "2027-10-29T18:00", votes: 0 },
      ],
    });

    const firstOption = event.pollOptions[0];
    if (!firstOption) throw new Error("Expected a date option.");
    const voted = await submitPollVote(event.slug, firstOption.id);
    expect(voted.pollOptions[0]?.votes).toBe(1);

    const withPhoto = await addEventPhoto(event.slug, {
      url: "https://example.com/family.jpg",
      caption: "Last reunion",
    });
    expect(withPhoto.photos).toHaveLength(1);

    const withTask = await addEventTask(event.slug, {
      title: "Order biryani",
      category: "Food",
      assignee: "Amina",
    });
    const firstTask = withTask.tasks[0];
    if (!firstTask) throw new Error("Expected a task.");
    expect(firstTask.completed).toBe(false);

    const completed = await toggleEventTask(event.slug, firstTask.id);
    expect(completed.tasks[0]?.completed).toBe(true);
  });

  it("rejects guest counts above the selected package limit", async () => {
    await expect(
      createEvent({
        category: "Wedding · Mehndi",
        title: "A large Mehndi",
        start: "2027-10-22T18:00",
        end: "2027-10-22T23:00",
        venue: "Garden",
        address: "Lahore",
        description: "",
        capacity: 501,
        packageSlug: "family-celebration",
        packagePriceCents: 249900,
        packageActiveUntil: "2028-01-20T18:00:00.000Z",
      }),
    ).rejects.toThrow("supports up to 500 guests");
  });
});
