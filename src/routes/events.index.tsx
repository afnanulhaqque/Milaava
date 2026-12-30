import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Baby,
  Cake,
  CalendarHeart,
  GraduationCap,
  Heart,
  Home,
  Moon,
  Music,
  Plus,
  QrCode,
  Sparkles,
  Users,
} from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";

export const Route = createFileRoute("/events/")({
  head: () => ({ meta: [{ title: "Events & Occasions | Milaava" }] }),
  component: EventsPage,
});

const categoryStyles: Record<
  string,
  {
    bg: string;
    iconBg: string;
    tagline: string;
  }
> = {
  Wedding: {
    bg: "from-rose-50 via-amber-50/60 to-background dark:from-rose-950/55 dark:via-amber-950/30 dark:to-card",
    iconBg: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    tagline: "From intimate engagements to grand walima receptions.",
  },
  Religious: {
    bg: "from-emerald-50 via-teal-50/50 to-background dark:from-emerald-950/55 dark:via-teal-950/30 dark:to-card",
    iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    tagline: "Graceful gatherings steeped in faith and tradition.",
  },
  Birthday: {
    bg: "from-amber-50 to-background dark:from-amber-950/45 dark:to-card",
    iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    tagline: "Playful parties, milestone dinners, and joyful toasts.",
  },
  Family: {
    bg: "from-orange-50 to-background dark:from-orange-950/45 dark:to-card",
    iconBg: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300",
    tagline: "Warm reunions and dinners that bring everyone home.",
  },
  Anniversary: {
    bg: "from-pink-50 to-background dark:from-pink-950/45 dark:to-card",
    iconBg: "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300",
    tagline: "Honoring every year and every silver or golden chapter.",
  },
  Baby: {
    bg: "from-sky-50 to-background dark:from-sky-950/45 dark:to-card",
    iconBg: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
    tagline: "Sweet beginnings, showers, and welcome celebrations.",
  },
  Graduation: {
    bg: "from-indigo-50 to-background dark:from-indigo-950/45 dark:to-card",
    iconBg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    tagline: "Celebrating proud achievements and new journeys ahead.",
  },
  "House Events": {
    bg: "from-stone-100 to-background dark:from-stone-800/50 dark:to-card",
    iconBg: "bg-stone-200 text-stone-700 dark:bg-stone-700/50 dark:text-stone-200",
    tagline: "Open your doors to warmth, blessings, and new memories.",
  },
  Parties: {
    bg: "from-violet-50 to-background dark:from-violet-950/45 dark:to-card",
    iconBg: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
    tagline: "Bridal showers, farewells, and nights worth remembering.",
  },
  Other: {
    bg: "from-muted/80 to-background dark:from-muted/40 dark:to-card",
    iconBg: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    tagline: "Something one-of-a-kind? Design an event page your way.",
  },
};

function CategoryIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  switch (name) {
    case "moon":
      return <Moon className={className} />;
    case "cake":
      return <Cake className={className} />;
    case "users":
      return <Users className={className} />;
    case "heart":
      return <Heart className={className} />;
    case "baby":
      return <Baby className={className} />;
    case "graduation":
      return <GraduationCap className={className} />;
    case "home":
      return <Home className={className} />;
    case "music":
      return <Music className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

function EventsPage() {
  const featured = eventCategories.slice(0, 2);
  const moreCategories = eventCategories.slice(2);

  return (
    <StoreLayout>
      <div className="page-width py-10 sm:py-14 lg:py-16">
        {/* Editorial Hero */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Kinds of Events
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Every gathering deserves its own stage.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Pick an occasion below to explore matching invitations or launch a shareable event
              page with RSVPs and QR check-in.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/events/new" className="primary-button">
                <Plus /> Create an event
              </Link>
              <Link to="/shop" search={{ category: "All" }} className="outline-button">
                Explore all cards <ArrowRight />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border/70 bg-foreground p-7 text-background shadow-sm dark:border-border dark:bg-card dark:text-foreground sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-background/60 dark:text-brand-marigold">
                Built for hosts
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Plan, invite &amp; welcome guests effortlessly.
              </h2>
              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/10 dark:bg-primary/15 dark:text-primary">
                    <CalendarHeart className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">Custom event pages</p>
                    <p className="text-xs text-background/70 dark:text-muted-foreground">
                      Dates, venue details, and schedules in one link.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/10 dark:bg-primary/15 dark:text-primary">
                    <Users className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">Live RSVP tracking</p>
                    <p className="text-xs text-background/70 dark:text-muted-foreground">
                      See who is attending and manage guest counts anytime.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/10 dark:bg-primary/15 dark:text-primary">
                    <QrCode className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">Instant QR check-in</p>
                    <p className="text-xs text-background/70 dark:text-muted-foreground">
                      Welcome guests smoothly right from your account.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Occasions */}
        <section className="mt-14 sm:mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Most Popular
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Signature celebrations
              </h2>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {featured.map((category) => {
              const style = categoryStyles[category.name] ?? categoryStyles.Other;
              return (
                <article
                  key={category.name}
                  className={`group flex flex-col justify-between rounded-3xl border border-border/80 bg-gradient-to-br ${style.bg} p-7 transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-8`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${style.iconBg}`}
                      >
                        <CategoryIcon name={category.icon} className="h-6 w-6" />
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {category.events.length} occasions
                      </span>
                    </div>
                    <h3 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                      {category.name}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                      {style.tagline}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {category.events.map((item) => (
                        <Link
                          key={item}
                          to="/shop"
                          search={{ category: item }}
                          className="rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                          {item}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-border/60 pt-5">
                    <Link
                      to="/shop"
                      search={{ category: category.name }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      Browse {category.name.toLowerCase()} cards <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/events/new"
                      className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Plus className="h-4 w-4" /> Create event
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* All Other Occasions */}
        <section className="mt-14 sm:mt-16">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Browse All
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              More moments to celebrate
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {moreCategories.map((category) => {
              const style = categoryStyles[category.name] ?? categoryStyles.Other;
              return (
                <article
                  key={category.name}
                  className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${style.iconBg}`}
                      >
                        <CategoryIcon name={category.icon} />
                      </span>
                      <Link
                        to="/events/new"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        title={`Create ${category.name} event`}
                        aria-label={`Create ${category.name} event`}
                      >
                        <Plus className="h-4 w-4" />
                      </Link>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-foreground">{category.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {style.tagline}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {category.events.map((item) => (
                        <Link
                          key={item}
                          to="/shop"
                          search={{ category: item }}
                          className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground/80 transition-colors hover:bg-primary/10 hover:text-primary"
                        >
                          {item}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border/50 pt-4">
                    <Link
                      to="/shop"
                      search={{ category: category.name }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      View cards <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom Host Banner */}
        <section className="mt-14 rounded-3xl border border-border/80 bg-muted/60 px-7 py-10 text-center sm:mt-16 sm:px-12 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Ready to host?
          </p>
          <h2 className="mx-auto mt-2 max-w-lg text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Manage all your created events inside your account.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Create a new celebration page in minutes, or view RSVPs and QR check-ins from your
            personal dashboard.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/events/new" className="primary-button">
              <Plus /> Create event
            </Link>
            <Link to="/account/events" className="outline-button">
              Go to My Events <ArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
