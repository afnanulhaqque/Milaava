import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  PackageCheck,
  Plus,
  QrCode,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import {
  clearFallbackAccount,
  useAccount,
  writeFallbackAccount,
  type AccountProfile,
} from "@/lib/account";
import { countConfirmedGuests, listEvents, type EventPage } from "@/lib/events";
import { getSupabaseClient, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/organizer")({
  head: () => ({ meta: [{ title: "Customer & Organizer | Milaava" }] }),
  component: EventOrganizerPage,
});

type OrganizerSection =
  | "Overview"
  | "My Events"
  | "Guests & RSVPs"
  | "QR Check-In"
  | "Packages"
  | "My Profile";

function EventOrganizerPage() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({ to: "/shop", replace: true });
  }, [navigate]);

  return null;
}

function _RemovedEventOrganizerPage() {
  const { account, loading, refresh } = useAccount();
  const navigate = useNavigate();
  const [section, setSection] = useState<OrganizerSection>("Overview");
  const [events, setEvents] = useState<EventPage[]>([]);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;
    void listEvents().then((items) => {
      if (active) setEvents(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loading && !account) {
      void navigate({ to: "/organizer/login" });
    }
  }, [account, loading, navigate]);

  const sections: Array<{
    label: OrganizerSection;
    icon: typeof LayoutDashboard;
  }> = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "My Events", icon: CalendarDays },
    { label: "Guests & RSVPs", icon: Users },
    { label: "QR Check-In", icon: QrCode },
    { label: "Packages", icon: ShieldCheck },
    { label: "My Profile", icon: UserRound },
  ];

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileSaved(false);
    setProfileError("");
    const form = new FormData(event.currentTarget);
    const nextAccount: AccountProfile = {
      ...account,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
    };

    try {
      if (supabase) {
        const { error } = await getSupabaseClient().auth.updateUser({
          data: { full_name: nextAccount.name, phone: nextAccount.phone },
        });
        if (error) throw error;
      } else {
        writeFallbackAccount(nextAccount);
      }

      refresh(nextAccount);
      setProfileSaved(true);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Your profile could not be updated.",
      );
    }
  }

  async function logout() {
    setLogoutError("");
    try {
      if (supabase) {
        const { error } = await getSupabaseClient().auth.signOut();
        if (error) throw error;
      } else {
        clearFallbackAccount();
      }
      await navigate({ to: "/organizer/login" });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "We could not sign you out.");
    }
  }

  const totalConfirmed = events.reduce((sum, ev) => sum + countConfirmedGuests(ev), 0);
  const totalCheckedIn = events.reduce(
    (sum, ev) =>
      sum +
      ev.rsvps
        .filter((r) => r.attending && r.checkedInAt)
        .reduce((s, r) => s + r.partySize, 0),
    0,
  );
  const totalRsvps = events.reduce((sum, ev) => sum + ev.rsvps.length, 0);

  if (loading || !account) {
    return (
      <StoreLayout>
        <section className="page-width account-page" aria-busy="true">
          <p>Loading organizer workspace...</p>
        </section>
      </StoreLayout>
    );
  }

  if (
    account.platformRole !== "event_organizer" &&
    account.platformRole !== "platform_admin" &&
    account.role !== "admin"
  ) {
    return (
      <StoreLayout>
        <section className="page-width event-not-found">
          <p className="page-kicker">ACCESS RESTRICTED</p>
          <h1>Organizer access required</h1>
          <p>Please sign in with an event organizer account to manage events and QR check-ins.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/organizer/login" className="primary-button">
              Organizer login
            </Link>
            <button type="button" className="outline-button" onClick={() => void logout()}>
              Sign out
            </button>
          </div>
        </section>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <section className="page-width account-page">
        <div className="account-heading">
          <div>
            <p className="page-kicker">EVENT ORGANIZER DASHBOARD</p>
            <h1>Welcome back, {account.name.split(" ")[0] || "Organizer"}</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/packages" className="outline-button">
              View Packages
            </Link>
            <Link to="/events/new" className="primary-button">
              <Plus /> Create Event
            </Link>
          </div>
        </div>

        <div className="customer-dashboard">
          <aside className="dashboard-sidebar">
            <div className="dashboard-profile">
              <div className="account-avatar">
                <UserRound />
              </div>
              <div>
                <strong>{account.name || "Event Organizer"}</strong>
                <span>{account.email}</span>
              </div>
            </div>
            <div className="px-2 pb-2">
              <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium">
                Organizer Account
              </span>
            </div>
            <nav className="dashboard-nav" aria-label="Organizer dashboard">
              {sections.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSection(label)}
                  className={section === label ? "active" : ""}
                >
                  <Icon />
                  <span>{label}</span>
                  {label === "My Events" && events.length > 0 && <b>{events.length}</b>}
                </button>
              ))}
            </nav>
            <button type="button" className="dashboard-login" onClick={() => void logout()}>
              Sign out
            </button>
            {logoutError && (
              <p className="dashboard-error" role="alert">
                {logoutError}
              </p>
            )}
          </aside>

          <div className="dashboard-content">
            {section === "Overview" && (
              <>
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">ORGANIZER SUMMARY</p>
                    <h2>Your events at a glance</h2>
                  </div>
                  <Link to="/events/new" className="outline-button">
                    New Event
                  </Link>
                </div>

                <div className="dashboard-stats">
                  <button
                    type="button"
                    onClick={() => setSection("My Events")}
                    className="text-left"
                  >
                    <span>
                      <CalendarDays />
                    </span>
                    <div>
                      <strong>{events.length}</strong>
                      <p>Total Events</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection("Guests & RSVPs")}
                    className="text-left"
                  >
                    <span>
                      <Users />
                    </span>
                    <div>
                      <strong>{totalConfirmed}</strong>
                      <p>Confirmed Guests</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection("QR Check-In")}
                    className="text-left"
                  >
                    <span>
                      <QrCode />
                    </span>
                    <div>
                      <strong>{totalCheckedIn}</strong>
                      <p>Checked In</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection("Guests & RSVPs")}
                    className="text-left"
                  >
                    <span>
                      <CheckCircle2 />
                    </span>
                    <div>
                      <strong>{totalRsvps}</strong>
                      <p>Total RSVPs</p>
                    </div>
                  </button>
                </div>

                <div className="dashboard-panel">
                  <div className="dashboard-title">
                    <div>
                      <p className="page-kicker">UPCOMING & ACTIVE</p>
                      <h2>Recent Events</h2>
                    </div>
                  </div>
                  <EventList events={events} />
                </div>
              </>
            )}

            {section === "My Events" && (
              <div className="dashboard-panel">
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">EVENT MANAGEMENT</p>
                    <h2>My Events</h2>
                  </div>
                  <Link to="/events/new" className="primary-button">
                    <Plus /> Create Event
                  </Link>
                </div>
                <EventList events={events} />
              </div>
            )}

            {section === "Guests & RSVPs" && (
              <div className="dashboard-panel">
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">ATTENDANCE</p>
                    <h2>Guests & RSVPs</h2>
                  </div>
                </div>
                {totalRsvps === 0 ? (
                  <div className="dashboard-empty">
                    <Users />
                    <h3>No RSVP responses yet</h3>
                    <p>Share your event link to start collecting guest confirmations.</p>
                    <Link to="/events/new" className="primary-button">
                      Create an event
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {events.map((ev) => (
                      <div key={ev.id} className="rounded-xl border p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-semibold">{ev.title}</h3>
                            <p className="text-xs opacity-70">
                              {countConfirmedGuests(ev)} confirmed / {ev.capacity} capacity
                            </p>
                          </div>
                          <Link
                            to="/events/$slug"
                            params={{ slug: ev.slug }}
                            className="outline-button"
                          >
                            Manage guests
                          </Link>
                        </div>
                        {ev.rsvps.length > 0 && (
                          <div className="grid gap-2 text-xs">
                            {ev.rsvps.slice(0, 5).map((r) => (
                              <div
                                key={r.id}
                                className="flex items-center justify-between rounded-lg border px-3 py-2"
                              >
                                <span className="font-medium">
                                  {r.guestName} ({r.partySize})
                                </span>
                                <span className="opacity-75">
                                  {r.checkedInAt
                                    ? "Checked in"
                                    : r.attending
                                      ? "Confirmed"
                                      : "Declined"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {section === "QR Check-In" && (
              <div className="dashboard-panel">
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">ON-SITE ACCESS</p>
                    <h2>QR Check-In</h2>
                  </div>
                </div>
                {events.length === 0 ? (
                  <div className="dashboard-empty">
                    <QrCode />
                    <h3>No active events</h3>
                    <p>Create an event to enable QR check-in passes for your guests.</p>
                    <Link to="/events/new" className="primary-button">
                      Create an event
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {events.map((ev) => (
                      <div key={ev.id} className="rounded-xl border p-5 space-y-3">
                        <h3 className="font-semibold">{ev.title}</h3>
                        <p className="text-xs opacity-75">
                          {ev.rsvps
                            .filter((r) => r.attending && r.checkedInAt)
                            .reduce((s, r) => s + r.partySize, 0)}{" "}
                          of {countConfirmedGuests(ev)} confirmed guests checked in
                        </p>
                        <Link
                          to="/events/$slug"
                          params={{ slug: ev.slug }}
                          className="primary-button inline-flex items-center gap-2"
                        >
                          <QrCode /> Open QR Scanner
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {section === "Packages" && (
              <div className="dashboard-panel">
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">EVENT PLANS</p>
                    <h2>Packages & Upgrades</h2>
                  </div>
                </div>
                <div className="dashboard-empty">
                  <PackageCheck />
                  <h3>Unlock higher guest limits & automation</h3>
                  <p>Browse available Milaava event packages for weddings and corporate events.</p>
                  <Link to="/packages" className="primary-button">
                    View all packages
                  </Link>
                </div>
              </div>
            )}

            {section === "My Profile" && (
              <div className="dashboard-panel">
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">PERSONAL INFORMATION</p>
                    <h2>Organizer Profile</h2>
                  </div>
                </div>
                <form className="profile-form" onSubmit={saveProfile}>
                  <label>
                    Full name
                    <input name="name" defaultValue={account.name || ""} required />
                  </label>
                  <label>
                    Email address
                    <input name="email" type="email" defaultValue={account.email || ""} required />
                  </label>
                  <label>
                    Phone number
                    <input
                      name="phone"
                      type="tel"
                      defaultValue={account.phone || ""}
                      placeholder="03XX XXX XXXX"
                    />
                  </label>
                  <button type="submit" className="primary-button">
                    Save changes
                  </button>
                  {profileSaved && (
                    <p className="profile-success" role="status">
                      Your profile has been updated.
                    </p>
                  )}
                  {profileError && (
                    <p className="auth-message" role="alert">
                      {profileError}
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}

function EventList({ events }: { events: EventPage[] }) {
  if (events.length === 0) {
    return (
      <div className="dashboard-empty">
        <CalendarDays />
        <h3>You have not created any events yet</h3>
        <p>Start by creating your first wedding, mehndi, or corporate event page.</p>
        <Link to="/events/new" className="primary-button">
          <Plus /> Create your first event
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {events.map((ev) => (
        <div key={ev.id} className="rounded-xl border p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wider opacity-60">{ev.category}</span>
              <span className="rounded-full border px-2.5 py-0.5 text-xs">{ev.status}</span>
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
  );
}
