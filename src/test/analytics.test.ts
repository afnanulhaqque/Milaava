import { describe, expect, it } from "vitest";
import {
  computeSuccessMetrics,
  exportMetricsCsv,
  filterEventsByRange,
  type EventRecord,
  type FeedbackRecord,
} from "@/lib/analytics";

describe("analytics success metrics", () => {
  it("computes all 8 success metrics accurately", () => {
    const events: EventRecord[] = [
      {
        id: "e1",
        organizerId: "o1",
        title: "Event 1",
        createdAt: "2026-12-10T10:00:00Z",
        status: "completed",
        isPaid: true,
        revenuePkr: 5000,
        linksSent: 100,
        linksOpened: 80,
        rsvpsSubmitted: 60,
      },
      {
        id: "e2",
        organizerId: "o1",
        title: "Event 2",
        createdAt: "2026-12-11T10:00:00Z",
        status: "published",
        isPaid: true,
        revenuePkr: 3000,
        linksSent: 100,
        linksOpened: 60,
        rsvpsSubmitted: 30,
      },
      {
        id: "e3",
        organizerId: "o2",
        title: "Event 3",
        createdAt: "2026-12-12T10:00:00Z",
        status: "draft",
        isPaid: false,
        revenuePkr: 0,
        linksSent: 0,
        linksOpened: 0,
        rsvpsSubmitted: 0,
      },
    ];

    const feedback: FeedbackRecord[] = [
      {
        id: "f1",
        eventId: "e1",
        rating: 5,
        comment: "Great!",
        author: "A",
        createdAt: "2026-12-11T10:00:00Z",
      },
      {
        id: "f2",
        eventId: "e2",
        rating: 4,
        comment: "Good",
        author: "B",
        createdAt: "2026-12-12T10:00:00Z",
      },
    ];

    const summary = computeSuccessMetrics(events, feedback);

    expect(summary.eventCreation).toBe(3);
    expect(summary.paidConversionPct).toBe(50); // 1 of 2 organizers paid
    expect(summary.guestEngagementPct).toBe(70); // 140 / 200
    expect(summary.rsvpRatePct).toBe(64.3); // 90 / 140
    expect(summary.completionPct).toBe(33.3); // 1 / 3
    expect(summary.revenuePerEventPkr).toBe(2667); // 8000 / 3 rounded
    expect(summary.repeatUsagePct).toBe(50); // 1 of 2 organizers has >1 event
    expect(summary.satisfactionAvg).toBe(4.5);
  });

  it("handles empty datasets without division-by-zero", () => {
    const summary = computeSuccessMetrics([], []);
    expect(summary.eventCreation).toBe(0);
    expect(summary.paidConversionPct).toBe(0);
    expect(summary.guestEngagementPct).toBe(0);
    expect(summary.rsvpRatePct).toBe(0);
    expect(summary.completionPct).toBe(0);
    expect(summary.revenuePerEventPkr).toBe(0);
    expect(summary.repeatUsagePct).toBe(0);
    expect(summary.satisfactionAvg).toBe(0);
  });

  it("filters events by time range and exports CSV", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    const events: EventRecord[] = [
      {
        id: "recent",
        organizerId: "o1",
        title: "Recent",
        createdAt: "2026-12-10T12:00:00Z",
        status: "completed",
        isPaid: true,
        revenuePkr: 4000,
        linksSent: 50,
        linksOpened: 40,
        rsvpsSubmitted: 20,
      },
      {
        id: "old",
        organizerId: "o2",
        title: "Old",
        createdAt: "2026-09-01T12:00:00Z",
        status: "completed",
        isPaid: true,
        revenuePkr: 2000,
        linksSent: 20,
        linksOpened: 10,
        rsvpsSubmitted: 5,
      },
    ];

    expect(filterEventsByRange(events, "7d", now)).toHaveLength(1);
    expect(filterEventsByRange(events, "all", now)).toHaveLength(2);

    const summary = computeSuccessMetrics(events, []);
    const csv = exportMetricsCsv(summary, "all");
    expect(csv).toContain("Event creation");
    expect(csv).toContain("Paid conversion");
    expect(csv).toContain("Satisfaction");
  });
});
