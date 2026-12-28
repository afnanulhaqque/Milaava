import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  Heart,
  Palette,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    createPageHead({
      title: "Our Story | Milaava",
      description:
        "Learn how Milaava crafts custom digital and printed invitation cards with thoughtful design, clear process, and personal care.",
      path: "/about",
    }),
  component: AboutPage,
});

const HIGHLIGHTS = [
  { value: "100%", label: "Custom-crafted for every family" },
  { value: "24–72 hrs", label: "Typical digital preview turnaround" },
  { value: "English & Urdu", label: "Bilingual invitation support" },
  { value: "WhatsApp Ready", label: "Crisp sharing on every phone" },
];

const VALUES = [
  {
    icon: Palette,
    title: "Thoughtful Craftsmanship",
    description:
      "Every invitation balances classic South Asian motifs, balanced typography, and calm negative space so your announcement feels timeless.",
  },
  {
    icon: Heart,
    title: "Made Personal",
    description:
      "We treat every wedding, nikkah, mehndi, and family milestone with genuine care—never rushing the names, duas, or details that matter most.",
  },
  {
    icon: Clock,
    title: "Clear & Timely Process",
    description:
      "From sharing your event details to approving your final preview, every step is simple, transparent, and tracked inside your Milaava account.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Before Delivery",
    description:
      "Nothing is finalized until you review and approve the preview. You receive high-resolution files ready to share on WhatsApp, email, or print.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Choose Your Design",
    description:
      "Browse our curated collection of wedding, nikkah, mehndi, engagement, birthday, and family event invitations.",
  },
  {
    step: "02",
    title: "Share Your Details",
    description:
      "Send names, dates, venues, dress codes, and optional bilingual text through our simple customization flow.",
  },
  {
    step: "03",
    title: "Preview & Refine",
    description:
      "Review your personalized digital preview and request revisions based on your selected package.",
  },
  {
    step: "04",
    title: "Approve & Celebrate",
    description:
      "Approve your final card and download crisp, share-ready files delivered straight to your account and WhatsApp.",
  },
];

function AboutPage() {
  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-16 md:space-y-24">
        {/* Hero */}
        <section className="max-w-3xl space-y-6">
          <p className="page-kicker !m-0">OUR STORY</p>
          <h1
            className="text-4xl md:text-6xl font-medium leading-[1.08] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            We make celebrations feel personal from the very first invite.
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[var(--muted-foreground)] max-w-2xl">
            Milaava creates thoughtful digital invitation cards for the occasions that bring
            families and friends together. Every design is prepared with care, clarity, and a
            distinctly warm South Asian sensibility—made effortless for modern sharing.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/shop" search={{}} className="primary-button inline-flex items-center gap-2">
              Explore Designs
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="secondary-button">
              Talk to Our Studio
            </Link>
          </div>
        </section>

        {/* Highlights Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-1.5"
            >
              <p
                className="text-2xl md:text-3xl font-medium text-[var(--primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.value}
              </p>
              <p className="text-xs md:text-sm text-[var(--muted-foreground)]">{item.label}</p>
            </div>
          ))}
        </section>

        {/* Origin / Mission */}
        <section className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          <div className="space-y-4">
            <p className="page-kicker !m-0">WHY MILAAVA</p>
            <h2
              className="text-3xl md:text-4xl font-medium leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Tradition deserves better than cluttered templates.
            </h2>
          </div>
          <div className="space-y-4 text-sm md:text-base leading-relaxed text-[var(--muted-foreground)]">
            <p>
              In South Asian families, an invitation is more than a date and a venue—it is the
              first glimpse of the warmth, hospitality, and joy waiting at the celebration. Yet
              creating a digital invite often meant settling for generic templates or juggling
              endless back-and-forth messages.
            </p>
            <p>
              We built Milaava to bring the poise of fine wedding stationery into a calm, modern
              digital experience. Whether you are hosting an intimate Nikkah, a vibrant Mehndi, a
              grand Walima, or a family milestone, our studio pairs curated design with a smooth
              ordering, preview, and approval workflow.
            </p>
            <div className="flex flex-wrap gap-6 pt-3 text-xs font-medium text-[var(--foreground)]">
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--primary)]" />
                Curated aesthetic
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--primary)]" />
                Family-first service
              </span>
              <span className="inline-flex items-center gap-2">
                <Send className="h-4 w-4 text-[var(--primary)]" />
                Ready to share anywhere
              </span>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="page-kicker !m-0">WHAT GUIDES US</p>
            <h2
              className="text-3xl md:text-4xl font-medium"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Designed with care, built for peace of mind.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <article
                  key={value.title}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-3"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-semibold text-[var(--foreground)]">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 md:p-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="page-kicker !m-0">OUR PROCESS</p>
              <h2
                className="text-3xl md:text-4xl font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                From idea to invite in four simple steps.
              </h2>
            </div>
            <Link to="/how-it-works" className="text-sm font-medium text-[var(--primary)] underline">
              See full guide
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="space-y-2 border-t border-[var(--border)] pt-4">
                <p className="text-xs font-bold tracking-widest text-[var(--primary)]">
                  {item.step}
                </p>
                <h3 className="text-base font-semibold text-[var(--foreground)]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--muted)_45%,var(--card))] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2
              className="text-2xl md:text-3xl font-medium"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ready to create your invitation?
            </h2>
            <p className="text-sm md:text-base text-[var(--muted-foreground)]">
              Explore our designs or reach out for a custom suite tailored to your celebration.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop" search={{}} className="primary-button">
              Browse Collection
            </Link>
            <Link to="/contact" className="secondary-button">
              Get in Touch
            </Link>
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
