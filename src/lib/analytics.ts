export type TimeRange = "7d" | "30d" | "90d" | "all";

export type DashboardView = "admin" | "organizer";

export interface EventRecord {
  id: string;
  organizerId: string;
  title: string;
  createdAt: string;
  status: "draft" | "published" | "completed";
  isPaid: boolean;
  revenuePkr: number;
  linksSent: number;
  linksOpened: number;
  rsvpsSubmitted: number;
}

export interface FeedbackRecord {
  id: string;
  eventId: string;
  rating: number; // 1-5
  comment: string;
  author: string;
  createdAt: string;
}

export interface SuccessMetricsSummary {
  eventCreation: number;
  paidConversionPct: number;
  guestEngagementPct: number;
  guestLinksOpened: number;
  rsvpRatePct: number;
  rsvpsSubmitted: number;
  completionPct: number;
  completedEvents: number;
  revenuePerEventPkr: number;
  totalRevenuePkr: number;
  repeatUsagePct: number;
  repeatOrganizers: number;
  totalOrganizers: number;
  satisfactionAvg: number;
  feedbackCount: number;
}

export interface TrendPoint {
  label: string;
  eventsCreated: number;
  eventsCompleted: number;
  revenuePkr: number;
  rsvps: number;
}

export interface AnalyticsDataset {
  events: EventRecord[];
  feedback: FeedbackRecord[];
  trends: Record<TimeRange, TrendPoint[]>;
}

function safePercent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

export function computeSuccessMetrics(
  events: EventRecord[],
  feedback: FeedbackRecord[],
): SuccessMetricsSummary {
  const eventCreation = events.length;

  const organizerMap = new Map<string, { total: number; paid: number }>();
  let totalRevenuePkr = 0;
  let totalLinksSent = 0;
  let guestLinksOpened = 0;
  let rsvpsSubmitted = 0;
  let completedEvents = 0;

  for (const ev of events) {
    const entry = organizerMap.get(ev.organizerId) ?? { total: 0, paid: 0 };
    entry.total += 1;
    if (ev.isPaid) entry.paid += 1;
    organizerMap.set(ev.organizerId, entry);

    totalRevenuePkr += ev.revenuePkr;
    totalLinksSent += ev.linksSent;
    guestLinksOpened += ev.linksOpened;
    rsvpsSubmitted += ev.rsvpsSubmitted;
    if (ev.status === "completed") completedEvents += 1;
  }

  const totalOrganizers = organizerMap.size;
  let paidOrganizers = 0;
  let repeatOrganizers = 0;
  for (const org of organizerMap.values()) {
    if (org.paid > 0) paidOrganizers += 1;
    if (org.total > 1) repeatOrganizers += 1;
  }

  const paidConversionPct = safePercent(paidOrganizers, totalOrganizers);
  const guestEngagementPct = safePercent(guestLinksOpened, totalLinksSent);
  const rsvpRatePct = safePercent(rsvpsSubmitted, guestLinksOpened);
  const completionPct = safePercent(completedEvents, eventCreation);
  const revenuePerEventPkr =
    eventCreation > 0 ? Math.round(totalRevenuePkr / eventCreation) : 0;
  const repeatUsagePct = safePercent(repeatOrganizers, totalOrganizers);

  const feedbackCount = feedback.length;
  const satisfactionAvg =
    feedbackCount > 0
      ? Math.round(
          (feedback.reduce((sum, item) => sum + item.rating, 0) /
            feedbackCount) *
            10,
        ) / 10
      : 0;

  return {
    eventCreation,
    paidConversionPct,
    guestEngagementPct,
    guestLinksOpened,
    rsvpRatePct,
    rsvpsSubmitted,
    completionPct,
    completedEvents,
    revenuePerEventPkr,
    totalRevenuePkr,
    repeatUsagePct,
    repeatOrganizers,
    totalOrganizers,
    satisfactionAvg,
    feedbackCount,
  };
}

export function filterEventsByRange(
  events: EventRecord[],
  range: TimeRange,
  now: Date = new Date(),
): EventRecord[] {
  if (range === "all") return events;
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return events.filter((ev) => new Date(ev.createdAt).getTime() >= cutoff);
}

export function getDefaultAnalyticsDataset(
  now: Date = new Date(),
): AnalyticsDataset {
  const daysAgo = (d: number) =>
    new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

  const events: EventRecord[] = [
    {
      id: "ev-101",
      organizerId: "org-1",
      title: "Zara & Hamza Nikah",
      createdAt: daysAgo(3),
      status: "completed",
      isPaid: true,
      revenuePkr: 6500,
      linksSent: 180,
      linksOpened: 158,
      rsvpsSubmitted: 132,
    },
    {
      id: "ev-102",
      organizerId: "org-1",
      title: "Zara & Hamza Walima",
      createdAt: daysAgo(2),
      status: "published",
      isPaid: true,
      revenuePkr: 5500,
      linksSent: 220,
      linksOpened: 190,
      rsvpsSubmitted: 148,
    },
    {
      id: "ev-103",
      organizerId: "org-2",
      title: "Amina's 1st Birthday",
      createdAt: daysAgo(6),
      status: "completed",
      isPaid: true,
      revenuePkr: 3500,
      linksSent: 90,
      linksOpened: 79,
      rsvpsSubmitted: 64,
    },
    {
      id: "ev-104",
      organizerId: "org-3",
      title: "Bilal & Sana Mehndi",
      createdAt: daysAgo(12),
      status: "completed",
      isPaid: true,
      revenuePkr: 4800,
      linksSent: 150,
      linksOpened: 129,
      rsvpsSubmitted: 102,
    },
    {
      id: "ev-105",
      organizerId: "org-3",
      title: "Bilal & Sana Baraat",
      createdAt: daysAgo(10),
      status: "completed",
      isPaid: true,
      revenuePkr: 7200,
      linksSent: 240,
      linksOpened: 210,
      rsvpsSubmitted: 175,
    },
    {
      id: "ev-106",
      organizerId: "org-4",
      title: "Tariq Family Reunion",
      createdAt: daysAgo(18),
      status: "published",
      isPaid: false,
      revenuePkr: 0,
      linksSent: 60,
      linksOpened: 42,
      rsvpsSubmitted: 25,
    },
    {
      id: "ev-107",
      organizerId: "org-5",
      title: "Hira & Saad Engagement",
      createdAt: daysAgo(25),
      status: "completed",
      isPaid: true,
      revenuePkr: 4200,
      linksSent: 110,
      linksOpened: 96,
      rsvpsSubmitted: 81,
    },
    {
      id: "ev-108",
      organizerId: "org-6",
      title: "Eid Milan Dinner",
      createdAt: daysAgo(45),
      status: "draft",
      isPaid: false,
      revenuePkr: 0,
      linksSent: 0,
      linksOpened: 0,
      rsvpsSubmitted: 0,
    },
    {
      id: "ev-109",
      organizerId: "org-5",
      title: "Hira Bridal Shower",
      createdAt: daysAgo(52),
      status: "completed",
      isPaid: true,
      revenuePkr: 3200,
      linksSent: 55,
      linksOpened: 51,
      rsvpsSubmitted: 46,
    },
  ];

  const feedback: FeedbackRecord[] = [
    {
      id: "fb-1",
      eventId: "ev-101",
      rating: 5,
      comment: "Guests loved the animated invite and QR check-in was seamless.",
      author: "Zara K.",
      createdAt: daysAgo(2),
    },
    {
      id: "fb-2",
      eventId: "ev-103",
      rating: 5,
      comment: "Super easy to customize and track RSVPs in real time.",
      author: "Nadia M.",
      createdAt: daysAgo(5),
    },
    {
      id: "fb-3",
      eventId: "ev-104",
      rating: 4,
      comment: "Beautiful templates; would love even more Urdu font options.",
      author: "Bilal S.",
      createdAt: daysAgo(9),
    },
    {
      id: "fb-4",
      eventId: "ev-107",
      rating: 5,
      comment: "Worth every rupee—saved us hours of follow-up calls.",
      author: "Hira A.",
      createdAt: daysAgo(20),
    },
  ];

  const trends: Record<TimeRange, TrendPoint[]> = {
    "7d": [
      { label: "Mon", eventsCreated: 1, eventsCompleted: 0, revenuePkr: 0, rsvps: 28 },
      { label: "Tue", eventsCreated: 0, eventsCompleted: 1, revenuePkr: 3500, rsvps: 42 },
      { label: "Wed", eventsCreated: 1, eventsCompleted: 0, revenuePkr: 5500, rsvps: 56 },
      { label: "Thu", eventsCreated: 1, eventsCompleted: 1, revenuePkr: 6500, rsvps: 74 },
      { label: "Fri", eventsCreated: 0, eventsCompleted: 0, revenuePkr: 0, rsvps: 48 },
      { label: "Sat", eventsCreated: 0, eventsCompleted: 0, revenuePkr: 0, rsvps: 62 },
      { label: "Sun", eventsCreated: 0, eventsCompleted: 0, revenuePkr: 0, rsvps: 34 },
    ],
    "30d": [
      { label: "Week 1", eventsCreated: 2, eventsCompleted: 1, revenuePkr: 4200, rsvps: 106 },
      { label: "Week 2", eventsCreated: 2, eventsCompleted: 2, revenuePkr: 12000, rsvps: 277 },
      { label: "Week 3", eventsCreated: 1, eventsCompleted: 1, revenuePkr: 3500, rsvps: 64 },
      { label: "Week 4", eventsCreated: 2, eventsCompleted: 1, revenuePkr: 12000, rsvps: 280 },
    ],
    "90d": [
      { label: "Month 1", eventsCreated: 2, eventsCompleted: 1, revenuePkr: 3200, rsvps: 46 },
      { label: "Month 2", eventsCreated: 3, eventsCompleted: 2, revenuePkr: 16200, rsvps: 358 },
      { label: "Month 3", eventsCreated: 4, eventsCompleted: 3, revenuePkr: 15500, rsvps: 369 },
    ],
    all: [
      { label: "Q1", eventsCreated: 2, eventsCompleted: 1, revenuePkr: 3200, rsvps: 46 },
      { label: "Q2", eventsCreated: 3, eventsCompleted: 2, revenuePkr: 16200, rsvps: 358 },
      { label: "Q3", eventsCreated: 4, eventsCompleted: 3, revenuePkr: 15500, rsvps: 369 },
    ],
  };

  return { events, feedback, trends };
}

export function exportMetricsCsv(
  summary: SuccessMetricsSummary,
  range: TimeRange,
): string {
  const rows: Array<[string, string, string]> = [
    ["Metric", "What to measure", `Value (${range})`],
    ["Event creation", "Number of events created", String(summary.eventCreation)],
    [
      "Paid conversion",
      "Percentage of organizers purchasing",
      `${summary.paidConversionPct}%`,
    ],
    [
      "Guest engagement",
      "Guests opening event links",
      `${summary.guestEngagementPct}% (${summary.guestLinksOpened} opens)`,
    ],
    [
      "RSVP rate",
      "Guests submitting responses",
      `${summary.rsvpRatePct}% (${summary.rsvpsSubmitted} RSVPs)`,
    ],
    [
      "Completion",
      "Events reaching completed status",
      `${summary.completionPct}% (${summary.completedEvents} completed)`,
    ],
    [
      "Revenue",
      "Revenue per event",
      `PKR ${summary.revenuePerEventPkr.toLocaleString("en-US")}`,
    ],
    [
      "Repeat usage",
      "Organizers creating another event",
      `${summary.repeatUsagePct}% (${summary.repeatOrganizers}/${summary.totalOrganizers})`,
    ],
    [
      "Satisfaction",
      "Customer ratings and feedback",
      `${summary.satisfactionAvg}/5 (${summary.feedbackCount} reviews)`,
    ],
  ];

  return rows
    .map((row) =>
      row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");
}
