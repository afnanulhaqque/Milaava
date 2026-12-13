import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Plus, QrCode, Users, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { useAccount } from "@/lib/account";
import { countConfirmedGuests, listEvents, type EventPage } from "@/lib/events";

export const Route = createFileRoute("/organizer")({
  head: () => ({ meta: [{ title: "Event Organizer | Milaava" }] }),
  component: EventOrganizerPage,
});

function EventOrganizerPage() {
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
          <p className="text-sm opacity-70">Loading organizer workspace...</p>
        </section>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <section className="page-width py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="page-kicker">EVENT ORGANIZER</p>
            <h1 className="text-3xl font-semibold">
              Welcome{account?.name ? `, ${account.name}` : ""}
            </h1>
            <p className="text-sm opacity-75 mt-1">
              Create events, manage paid packages, track RSVPs, and run QR check-in.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium"
            >
              <ShieldCheck className="h-4 w-4" /> View Packages
            </Link>
            <Link
              to="/events/new"
              className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
            >
              <Plus className="h-4 w-4" /> Create Event
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border p-4">
            <p className="text-xs uppercase tracking-wider opacity-60">Total Events</p>
            <p className="mt-1 text-2xl font-semibold">{events.length}</p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs uppercase tracking-wider opacity-60">Confirmed Guests</p>
            <p className="mt-1 text-2xl font-semibold">
              {events.reduce((sum, ev) => sum + countConfirmedGuests(ev), 0)}
            </p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs uppercase tracking-wider opacity-60">Checked In</p>
            <p className="mt-1 text-2xl font-semibold">
              {events.reduce(
                (sum, ev) =>
                  sum +
                  ev.rsvps
                    .filter((r) => r.attending && r.checkedInAt)
                    .reduce((s, r) => s + r.partySize, 0),
                0,
              )}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your Events</h2>
          {events.length === 0 ? (
            <div className="rounded-xl border p-8 text-center">
              <p className="text-sm opacity-75">You have not created any events yet.</p>
              <Link
                to="/events/new"
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" /> Create your first event
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((ev) => (
                <div key={ev.id} className="rounded-xl border p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-wider opacity-60">
                        {ev.category}
                      </span>
                      <span className="rounded-full border px-2.5 py-0.5 text-xs">
                        {ev.status}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-semibold">{ev.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs opacity-75">
                      <CalendarDays className="h-3.5 w-3.5" /> {ev.venue || "Venue TBD"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {countConfirmedGuests(ev)} / {ev.capacity}
                    </span>
                    <Link
                      to="/events/$slug"
                      params={{ slug: ev.slug }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-black px-3 py-1.5 font-medium text-white"
                    >
                      <QrCode className="h-3.5 w-3.5" /> Manage & QR Check-in
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  );
}
