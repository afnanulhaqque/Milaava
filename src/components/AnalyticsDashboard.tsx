import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  MailCheck,
  RefreshCw,
  Repeat,
  Star,
  TrendingUp,
} from "lucide-react";
import { listOrdersRemote, type CheckoutOrder } from "@/data/orders";
import { supabase } from "@/lib/supabase";
import {
  computeSuccessMetrics,
  exportMetricsCsv,
  filterEventsByRange,
  type DashboardView,
  type EventRecord,
  type FeedbackRecord,
  type TimeRange,
  type TrendPoint,
} from "@/lib/analytics";

function buildDynamicTrends(events: EventRecord[], range: TimeRange): TrendPoint[] {
  const buckets = new Map<string, TrendPoint>();
  const now = new Date();

  const days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : null;
  const filtered = filterEventsByRange(events, range);

  if (days !== null && days <= 14) {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      buckets.set(label, { label, eventsCreated: 0, eventsCompleted: 0, revenuePkr: 0, rsvps: 0 });
    }
    for (const ev of filtered) {
      const d = new Date(ev.createdAt);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const pt = buckets.get(label);
      if (!pt) continue;
      pt.eventsCreated += 1;
      if (ev.status === "completed") pt.eventsCompleted += 1;
      pt.revenuePkr += ev.revenuePkr;
      pt.rsvps += ev.rsvpsSubmitted;
    }
    return Array.from(buckets.values());
  }

  for (const ev of filtered) {
    const d = new Date(ev.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const label = d.toLocaleDateString("en-US", { month: "short", year: range === "all" ? "2-digit" : undefined });
    const pt = buckets.get(label) ?? {
      label,
      eventsCreated: 0,
      eventsCompleted: 0,
      revenuePkr: 0,
      rsvps: 0,
    };
    pt.eventsCreated += 1;
    if (ev.status === "completed") pt.eventsCompleted += 1;
    pt.revenuePkr += ev.revenuePkr;
    pt.rsvps += ev.rsvpsSubmitted;
    buckets.set(label, pt);
  }

  return Array.from(buckets.values());
}

function mapOrdersToEventRecords(orders: CheckoutOrder[]): EventRecord[] {
  return orders.map((ord) => {
    const isPaid =
      ord.paymentStatus === "verified" ||
      ord.status === "Paid" ||
      ord.status === "Designing" ||
      ord.status === "Preview Ready" ||
      ord.status === "Awaiting Customer Approval" ||
      ord.status === "Revision Requested" ||
      ord.status === "Approved" ||
      ord.status === "Ready for Delivery" ||
      ord.status === "Completed";
    const status: EventRecord["status"] =
      ord.status === "Completed" || ord.status === "Ready for Delivery"
        ? "completed"
        : isPaid
          ? "published"
          : "draft";
    const title =
      ord.event?.names ||
      (ord.premiumDetails
        ? `${ord.premiumDetails.partner1Name} & ${ord.premiumDetails.partner2Name}`.trim()
        : ord.items[0]?.name) ||
      ord.id;
    return {
      id: ord.id,
      organizerId: ord.customer.email || ord.customer.phone || ord.id,
      title,
      createdAt: ord.createdAt,
      status,
      isPaid,
      revenuePkr: Number(ord.total || 0),
      linksSent: status === "draft" ? 0 : 1,
      linksOpened: ord.preview ? 1 : 0,
      rsvpsSubmitted: ord.status === "Completed" ? 1 : 0,
    };
  });
}

const RANGE_OPTIONS: Array<{ value: TimeRange; label: string }> = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "All time" },
];

const FUNNEL_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#10b981"];

export function AnalyticsDashboard() {
  const [range, setRange] = useState<TimeRange>("30d");
  const [view, setView] = useState<DashboardView>("admin");
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const loadLiveMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const orders = await listOrdersRemote();
      const orderRecords = mapOrdersToEventRecords(orders);

      let eventRecords: EventRecord[] = [];
      let feedbackRecords: FeedbackRecord[] = [];

      if (supabase) {
        try {
          const { data: dbEvents } = await supabase
            .from("events")
            .select("id, owner_id, title, created_at, status, is_paid, revenue_pkr");
          if (Array.isArray(dbEvents)) {
            eventRecords = dbEvents.map((row: Record<string, unknown>) => ({
              id: String(row.id ?? ""),
              organizerId: String(row.owner_id ?? "unknown"),
              title: String(row.title ?? "Untitled Event"),
              createdAt: String(row.created_at ?? new Date().toISOString()),
              status:
                row.status === "completed" || row.status === "published"
                  ? row.status
                  : "draft",
              isPaid: Boolean(row.is_paid),
              revenuePkr: Number(row.revenue_pkr ?? 0),
              linksSent: 0,
              linksOpened: 0,
              rsvpsSubmitted: 0,
            }));
          }
        } catch {
          // Table may not exist in every environment; fall back to orders data.
        }

        try {
          const { data: dbFeedback } = await supabase
            .from("feedback")
            .select("id, event_id, rating, comment, author, created_at")
            .order("created_at", { ascending: false })
            .limit(20);
          if (Array.isArray(dbFeedback)) {
            feedbackRecords = dbFeedback.map((row: Record<string, unknown>) => ({
              id: String(row.id ?? ""),
              eventId: String(row.event_id ?? ""),
              rating: Number(row.rating ?? 5),
              comment: String(row.comment ?? ""),
              author: String(row.author ?? "Customer"),
              createdAt: String(row.created_at ?? new Date().toISOString()),
            }));
          }
        } catch {
          // Feedback table optional.
        }
      }

      setEvents([...eventRecords, ...orderRecords]);
      setFeedback(feedbackRecords);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err) {
      console.error("Failed to load live reports data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLiveMetrics();
  }, [loadLiveMetrics]);

  const primaryOrganizerId = events[0]?.organizerId ?? "";

  const filteredEvents = useMemo(() => {
    const byRange = filterEventsByRange(events, range);
    if (view === "organizer" && primaryOrganizerId) {
      return byRange.filter((ev) => ev.organizerId === primaryOrganizerId);
    }
    return byRange;
  }, [events, range, view, primaryOrganizerId]);

  const filteredFeedback = useMemo(() => {
    const eventIds = new Set(filteredEvents.map((ev) => ev.id));
    return feedback.filter((fb) => eventIds.has(fb.eventId));
  }, [feedback, filteredEvents]);

  const summary = useMemo(
    () => computeSuccessMetrics(filteredEvents, filteredFeedback),
    [filteredEvents, filteredFeedback],
  );

  const trendData = useMemo(
    () => buildDynamicTrends(filteredEvents, range),
    [filteredEvents, range],
  );

  const funnelData = useMemo(
    () => [
      { stage: "Events", count: summary.eventCreation },
      {
        stage: "Paid",
        count: filteredEvents.filter((ev) => ev.isPaid).length,
      },
      { stage: "Link Opens", count: summary.guestLinksOpened },
      { stage: "RSVPs", count: summary.rsvpsSubmitted },
    ],
    [filteredEvents, summary],
  );

  const revenueByEvent = useMemo(
    () =>
      filteredEvents
        .filter((ev) => ev.revenuePkr > 0)
        .slice(0, 6)
        .map((ev) => ({
          name: ev.title.length > 16 ? `${ev.title.slice(0, 15)}…` : ev.title,
          revenue: ev.revenuePkr,
        })),
    [filteredEvents],
  );

  function handleExportCsv() {
    const csv = exportMetricsCsv(summary, range);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `milaava-success-metrics-${view}-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const kpiCards = [
    {
      title: "Event creation",
      subtitle: "Number of events created",
      value: String(summary.eventCreation),
      meta: `${summary.totalOrganizers} active organizers`,
      icon: CalendarPlus,
      accent: "text-indigo-600 bg-indigo-50",
    },
    {
      title: "Paid conversion",
      subtitle: "Percentage of organizers purchasing",
      value: `${summary.paidConversionPct}%`,
      meta: "Organizer purchase rate",
      icon: CreditCard,
      accent: "text-emerald-600 bg-emerald-50",
    },
    {
      title: "Guest engagement",
      subtitle: "Guests opening event links",
      value: `${summary.guestEngagementPct}%`,
      meta: `${summary.guestLinksOpened.toLocaleString("en-US")} link opens`,
      icon: Eye,
      accent: "text-sky-600 bg-sky-50",
    },
    {
      title: "RSVP rate",
      subtitle: "Guests submitting responses",
      value: `${summary.rsvpRatePct}%`,
      meta: `${summary.rsvpsSubmitted.toLocaleString("en-US")} responses`,
      icon: MailCheck,
      accent: "text-violet-600 bg-violet-50",
    },
    {
      title: "Completion",
      subtitle: "Events reaching completed status",
      value: `${summary.completionPct}%`,
      meta: `${summary.completedEvents} of ${summary.eventCreation} completed`,
      icon: CheckCircle2,
      accent: "text-teal-600 bg-teal-50",
    },
    {
      title: "Revenue",
      subtitle: "Revenue per event",
      value: `PKR ${summary.revenuePerEventPkr.toLocaleString("en-US")}`,
      meta: `PKR ${summary.totalRevenuePkr.toLocaleString("en-US")} total`,
      icon: TrendingUp,
      accent: "text-amber-600 bg-amber-50",
    },
    {
      title: "Repeat usage",
      subtitle: "Organizers creating another event",
      value: `${summary.repeatUsagePct}%`,
      meta: `${summary.repeatOrganizers} repeat organizers`,
      icon: Repeat,
      accent: "text-rose-600 bg-rose-50",
    },
    {
      title: "Satisfaction",
      subtitle: "Customer ratings and feedback",
      value: summary.feedbackCount > 0 ? `${summary.satisfactionAvg} / 5` : "—",
      meta: `${summary.feedbackCount} verified reviews`,
      icon: Star,
      accent: "text-yellow-600 bg-yellow-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">
            Success Metrics Analytics
          </h2>
          <p className="text-xs text-stone-500">
            Live data from orders &amp; events
            {lastUpdated ? ` · Updated ${lastUpdated}` : loading ? " · Loading…" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadLiveMetrics()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <div
            className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-0.5"
            role="group"
            aria-label="Dashboard perspective"
          >
            <button
              type="button"
              onClick={() => setView("admin")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                view === "admin"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => setView("organizer")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                view === "organizer"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Organizer
            </button>
          </div>

          <div
            className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-0.5"
            role="group"
            aria-label="Time range"
          >
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  range === opt.value
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 8 Success Metric KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                    {card.title}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-stone-900">
                    {card.value}
                  </p>
                </div>
                <span className={`rounded-lg p-2 ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-xs text-stone-500">{card.subtitle}</p>
              <p className="mt-0.5 text-xs font-medium text-stone-700">
                {card.meta}
              </p>
            </article>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-stone-900">
              Event Creation & Completion Trend
            </h3>
            <p className="text-xs text-stone-500">
              Created events vs. events reaching completed status
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="eventsCreated"
                  name="Events Created"
                  stroke="#6366f1"
                  fill="#e0e7ff"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="eventsCompleted"
                  name="Completed"
                  stroke="#10b981"
                  fill="#d1fae5"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-stone-900">
              Conversion & Engagement Funnel
            </h3>
            <p className="text-xs text-stone-500">
              From event creation to paid orders, link opens, and RSVPs
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]}>
                  {funnelData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={FUNNEL_COLORS[idx % FUNNEL_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Row: Revenue per Event & Customer Satisfaction */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-stone-900">
              Revenue per Event (PKR)
            </h3>
            <p className="text-xs text-stone-500">
              Top paid events in the selected period
            </p>
          </div>
          {revenueByEvent.length === 0 ? (
            <p className="py-12 text-center text-sm text-stone-500">
              No paid events in this range.
            </p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByEvent} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="revenue"
                    name="Revenue (PKR)"
                    fill="#f59e0b"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">
                Customer Satisfaction & Feedback
              </h3>
              <p className="text-xs text-stone-500">
                Recent organizer ratings and reviews
              </p>
            </div>
            <span className="rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-semibold text-yellow-700">
              {summary.satisfactionAvg > 0
                ? `${summary.satisfactionAvg} ★`
                : "No ratings"}
            </span>
          </div>

          {filteredFeedback.length === 0 ? (
            <p className="py-12 text-center text-sm text-stone-500">
              No customer feedback recorded for this selection.
            </p>
          ) : (
            <ul className="space-y-3">
              {filteredFeedback.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-stone-100 bg-stone-50 p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-800">
                      {item.author}
                    </span>
                    <span className="font-medium text-amber-600">
                      {"★".repeat(item.rating)}
                      {"☆".repeat(5 - item.rating)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-600">{item.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
