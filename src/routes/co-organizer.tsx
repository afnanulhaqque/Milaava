import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, QrCode, UserCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { useAccount } from "@/lib/account";
import { countConfirmedGuests, listEvents, type EventPage } from "@/lib/events";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/co-organizer")({
  head: () =>
    createPageHead({
      title: "Co-Organizer",
      path: "/co-organizer",
      noindex: true,
    }),
  component: CoOrganizerPage,
});

function CoOrganizerPage() {
  const { account, loading } = useAccount();
  const [events, setEvents] = useState<EventPage[]>([]);

  useEffect(() => {
    let active = true;
    void listEvents().then((items) => {
      if (active) setEvents(items);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <StoreLayout>
        <section className="page-width py-12">
          <p className="text-sm opacity-70">Loading co-organizer workspace...</p>
        </section>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <section className="page-width py-10 space-y-8">
        <div>
          <p className="page-kicker">CO-ORGANIZER</p>
          <h1 className="text-3xl font-semibold">
            Welcome{account?.name ? `, ${account.name}` : ""}
          </h1>
          <p className="text-sm opacity-75 mt-1">
            Manage assigned event features: guest check-in, RSVPs, and day-of coordination.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Assigned Events</h2>
          {events.length === 0 ? (
            <div className="rounded-xl border p-8 text-center">
              <p className="text-sm opacity-75">No events assigned yet.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((ev) => {
                const checkedIn = ev.rsvps
                  .filter((r) => r.attending && r.checkedInAt)
                  .reduce((s, r) => s + r.partySize, 0);
                return (
                  <div
                    key={ev.id}
                    className="rounded-xl border p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="text-xs uppercase tracking-wider opacity-60">
                        {ev.category}
                      </span>
                      <h3 className="mt-1 text-lg font-semibold">{ev.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs opacity-75">
                        <CalendarDays className="h-3.5 w-3.5" /> {ev.venue || "Venue TBD"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" /> {countConfirmedGuests(ev)} confirmed
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="h-3.5 w-3.5" /> {checkedIn} checked in
                        </span>
                      </div>
                      <Link
                        to="/events/$slug"
                        params={{ slug: ev.slug }}
                        className="inline-flex items-center gap-1.5 rounded-md bg-black px-3 py-1.5 font-medium text-white"
                      >
                        <QrCode className="h-3.5 w-3.5" /> Open Check-in
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  );
}
