import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  Heart,
  Layers,
  Palette,
  ShieldCheck,
} from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead, getBreadcrumbJsonLd, getOrganizationJsonLd } from "@/lib/seo";

const KEYWORDS =
  "about Milaava, Milaava our story, digital wedding invitations Pakistan, custom Nikkah cards, Mehndi e-invites, South Asian wedding stationery, WhatsApp invitation cards";

export const Route = createFileRoute("/about")({
  head: () => ({
    ...createPageHead({
      title: "About Milaava & Our Story | Digital Invitation Studio",
      description:
        "Discover Milaava and the story behind our custom digital invitation cards for weddings, Nikkah, Mehndi, Walima, engagements, and family celebrations across Pakistan and worldwide.",
      path: "/about",
      keywords: KEYWORDS,
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(getOrganizationJsonLd()),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About & Our Story", path: "/about" },
          ]),
        ),
      },
    ],
  }),
  component: AboutPage,
});

const HIGHLIGHTS = [
  { value: "100%", label: "Bespoke personalization for every order" },
  { value: "24–72 hrs", label: "Typical digital preview turnaround" },
  { value: "EN & اردو", label: "Bilingual English & Urdu typography" },
  { value: "HD Ready", label: "Optimized for WhatsApp, web & print" },
];

const STORY_CHAPTERS = [
  {
    year: "Chapter 01",
    title: "The Spark",
    description:
      "Milaava began with a simple frustration shared by countless families: planning a wedding or milestone should feel joyful, yet finding a refined digital invitation that respected South Asian tradition meant settling for cluttered templates or slow back-and-forth messaging.",
  },
  {
    year: "Chapter 02",
    title: "Craft Meets Convenience",
    description:
      "We combined timeless editorial typography, delicate motifs, and warm palettes with a calm online workflow. Families can now browse curated designs, submit their event details, review proofs, and approve final cards without stress.",
  },
  {
    year: "Chapter 03",
    title: "Bringing Everyone Together",
    description:
      "Today, Milaava serves couples and hosts across Pakistan and the diaspora—helping them share Nikkah, Mehndi, Barat, Walima, engagement, birthday, and religious invitations instantly with loved ones near and far.",
  },
];

const VALUES = [
  {
    icon: Palette,
    title: "Editorial Craftsmanship",
    description:
      "Every card balances cultural motifs, balanced hierarchy, and generous breathing room so your celebration announcement feels timeless.",
  },
  {
    icon: Heart,
    title: "Personally Reviewed",
    description:
      "We treat every name, dua, venue, and family credit with genuine care—never rushing the details that make an invitation meaningful.",
  },
  {
    icon: Clock,
    title: "Transparent Process",
    description:
      "From customization to preview approval, every milestone is straightforward, on schedule, and tracked inside your Milaava account.",
  },
  {
    icon: ShieldCheck,
    title: "Approved Before Release",
    description:
      "Nothing is finalized until you sign off on the proof. You receive crisp, high-resolution files ready for WhatsApp, email, or print.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Choose a Design",
    description:
      "Explore curated digital invitations for weddings, Nikkah, Mehndi, engagements, birthdays, and family milestones.",
  },
  {
    step: "02",
    title: "Share Your Details",
    description:
      "Submit names, dates, venues, dress codes, RSVP numbers, and optional English or Urdu text through our easy form.",
  },
  {
    step: "03",
    title: "Preview & Refine",
    description:
      "Review your personalized digital proof and request edits within your package revision rounds.",
  },
  {
    step: "04",
    title: "Approve & Share",
    description:
      "Sign off on your final card and download crisp, share-ready files delivered to your account and WhatsApp.",
  },
];

function AboutPage() {
  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-16 md:space-y-24">
        {/* Hero */}
        <section className="grid lg:grid-cols-[1.25fr_0.75fr] gap-10 items-end border-b border-[var(--border)] pb-14">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-marigold)]" />
              About Milaava
            </p>
            <h1
              className="text-4xl md:text-6xl font-medium leading-[1.06] tracking-tight text-[var(--foreground)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Thoughtful digital invitations for the moments that bring everyone together.
            </h1>
            <p className="text-base md:text-lg leading-relaxed text-[var(--muted-foreground)] max-w-2xl">
              Milaava is a digital invitation studio designing refined, customizable e-invites for
              weddings, Nikkah, Mehndi, Walima, engagements, birthdays, and family gatherings. We
              blend classic South Asian warmth with effortless modern sharing.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/shop" search={{ category: "" }} className="primary-button inline-flex items-center gap-2">
                Explore Designs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#our-story" className="secondary-button">
                Read Our Story
              </a>
            </div>
          </div>

          <aside className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 md:p-7 space-y-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              At a glance
            </p>
            <div className="grid grid-cols-2 gap-4">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-1"
                >
                  <p
                    className="text-xl md:text-2xl font-semibold text-[var(--primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {item.value}
                  </p>
                  <p className="text-[11px] leading-snug text-[var(--muted-foreground)]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </section>

        {/* Our Story */}
        <section
          id="our-story"
          className="scroll-mt-24 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-center border-y border-[var(--border)] py-14 md:py-20"
          style={{
            background:
              "linear-gradient(135deg, color-mix(in srgb, var(--secondary) 55%, var(--background)) 0%, var(--background) 60%, color-mix(in srgb, var(--muted) 65%, var(--background)) 100%)",
          }}
        >
          {/* Left: Editorial Visual Frame */}
          <div className="relative px-4 sm:px-6">
            <div className="relative mx-auto max-w-md">
              <div
                aria-hidden="true"
                className="absolute -inset-3 translate-x-2 translate-y-2 rounded-2xl border border-[var(--brand-marigold)]/50"
              />
              <figure className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--secondary)] shadow-md">
                <img
                  src="/images/hero-invite-main.jpg"
                  alt="Custom Milaava digital wedding invitation preview"
                  className="aspect-[4/5] w-full object-cover object-center"
                />
                <figcaption className="flex items-center justify-between gap-4 border-t border-[var(--border)] bg-[color-mix(in_srgb,var(--secondary)_70%,var(--background))] px-5 py-3.5 text-xs">
                  <span
                    className="text-base italic text-[var(--foreground)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Crafted for every gathering
                  </span>
                  <span className="font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                    Milaava
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Right: Clean Vertical Editorial Narrative */}
          <div className="space-y-8 px-4 sm:px-6 lg:pr-8">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
                <span className="h-px w-6 bg-[var(--brand-marigold)]" />
                Our Story
              </p>
              <h2
                className="text-3xl md:text-5xl font-medium leading-[1.08] text-[var(--foreground)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Built to honor tradition without the clutter.
              </h2>
            </div>

            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {STORY_CHAPTERS.map((chapter, index) => (
                <article
                  key={chapter.year}
                  className="grid grid-cols-[auto_1fr] gap-5 py-5 items-start"
                >
                  <span
                    className="text-2xl font-medium text-[var(--brand-marigold)] leading-none pt-1"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    0{index + 1}
                  </span>
                  <div className="space-y-1.5">
                    <h3
                      className="text-xl md:text-2xl font-medium text-[var(--foreground)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {chapter.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {chapter.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <blockquote className="space-y-1.5">
              <p
                className="text-lg md:text-xl italic leading-snug text-[var(--foreground)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                “An invitation should feel like a warm welcome before the first guest even arrives.”
              </p>
              <footer className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                — The Milaava Studio
              </footer>
            </blockquote>
          </div>
        </section>

        {/* Core Values */}
        <section className="space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="page-kicker !m-0">OUR PROMISE</p>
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
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-3 hover:border-[var(--primary)]/40 transition-colors"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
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

        {/* Process */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 md:p-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="page-kicker !m-0">HOW IT WORKS</p>
              <h2
                className="text-3xl md:text-4xl font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                From idea to invite in four simple steps.
              </h2>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] underline underline-offset-4"
            >
              See full guide
              <ArrowRight className="h-4 w-4" />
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
        <section className="rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--secondary)_55%,var(--card))] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--primary)]">
              <Layers className="h-4 w-4" />
              Ready when you are
            </p>
            <h2
              className="text-2xl md:text-4xl font-medium"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Start crafting your invitation today.
            </h2>
            <p className="text-sm md:text-base text-[var(--muted-foreground)]">
              Browse our curated collection or contact our studio for a custom wedding suite.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop" search={{ category: "" }} className="primary-button">
              Browse Collection
            </Link>
            <Link to="/contact" className="secondary-button">
              Contact Our Studio
            </Link>
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
