import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Palette,
  Send,
  Sparkles,
  Wand2,
} from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/how-it-works")({
  head: () =>
    createPageHead({
      title: "How It Works",
      description:
        "See how Milaava creates your personalised digital and interactive invitation cards from design selection to WhatsApp-ready delivery.",
      path: "/how-it-works",
    }),
  component: HowItWorksPage,
});

const steps = [
  {
    number: "01",
    title: "Pick Your Design",
    subtitle: "Browse occasions that fit your celebration",
    description:
      "Explore curated cards for Weddings, Nikkah, Mehndi, Engagement, Birthdays, Family Events, and Religious gatherings. Choose between Classic Digital cards or interactive Premium Invite links.",
    highlights: ["Filter by occasion & style", "Preview live card layouts", "English & Urdu support"],
    icon: Sparkles,
    cta: { label: "Browse Shop", to: "/shop" as const },
  },
  {
    number: "02",
    title: "Personalise Every Detail",
    subtitle: "Share names, dates, venues & colours",
    description:
      "Add your event details, preferred colour palette, wording, and venue map. Want something completely custom? Request bespoke touches directly during checkout or on the customize page.",
    highlights: ["Custom names & dates", "Venue & RSVP links", "Colour & font tailoring"],
    icon: Palette,
    cta: { label: "Customize a Card", to: "/customize" as const },
  },
  {
    number: "03",
    title: "Order & Review Your Proof",
    subtitle: "Simple checkout with revision rounds",
    description:
      "Complete your order securely in minutes. Our design team prepares your first preview and shares it in your account for approval. Standard cards include two revision rounds to make sure every word is perfect.",
    highlights: ["Track progress in Account", "2 included revision rounds", "Quick designer turnaround"],
    icon: CreditCard,
    cta: { label: "Track an Order", to: "/track-order" as const },
  },
  {
    number: "04",
    title: "Share With Everyone",
    subtitle: "WhatsApp-ready files & live invite links",
    description:
      "Once approved, download high-resolution WhatsApp-ready digital files or launch your interactive Premium Invite link with music, countdowns, and guest RSVPs — ready to send to family and friends.",
    highlights: ["WhatsApp-ready HD format", "Interactive invite links", "Instant digital sharing"],
    icon: Send,
    cta: { label: "See Premium Cards", to: "/premium-cards" as const },
  },
];

const pricingOptions = [
  {
    badge: "From Our Collection",
    name: "Ready design",
    price: "PKR 2,499 – 8,999",
    description: "Pick a design from the collection. We put your names, dates and venues in.",
    featured: true,
    to: "/shop" as const,
    ctaLabel: "Browse Shop",
    features: [
      "Any design from the collection",
      "Your names, dates, venues and maps",
      "A private link for each guest, with their name",
      "English + Urdu (native-checked)",
      "1 revision after your preview, on the same link",
    ],
  },
  {
    badge: "Fully Custom",
    name: "Made from scratch",
    price: "PKR 6,000",
    description: "A custom card built from your references and ideas, made only for your event.",
    featured: false,
    to: "/contact" as const,
    ctaLabel: "Submit Request",
    features: [
      "Everything in Ready design",
      "A new design built around your family, colours and story",
      "Your own photos and footage on the pages",
      "Draft shared privately before anyone else sees it",
    ],
  },
];

const formats = [
  {
    badge: "Most Popular",
    title: "Digital Invitation Cards",
    description:
      "Crisp, mobile-friendly designs delivered ready to share instantly on WhatsApp, Instagram, and email.",
    perks: ["2–4 working days delivery", "High-res image or PDF", "Two revision rounds included"],
  },
  {
    badge: "Interactive",
    title: "Premium Invite Links",
    description:
      "A living web invitation crafted for modern celebrations — complete with smooth animations, music, venue maps, and RSVP management.",
    perks: ["Personalised shareable URL", "Music & event countdown", "Co-organizer & guest tools"],
  },
  {
    badge: "Tailored",
    title: "Custom Design Requests",
    description:
      "Have a specific theme, colour palette, or wording in mind? Send your details and our designers will craft a bespoke digital invitation for your occasion.",
    perks: ["Matched to your event theme", "English, Urdu or bilingual text", "Direct designer approval flow"],
  },
];

const quickFaqs = [
  {
    q: "How long does it take to receive my card?",
    a: "Most standard designs are ready within 2–4 working days, depending on how much customisation you request.",
  },
  {
    q: "Can I make changes after seeing the preview?",
    a: "Yes. Every standard order includes two revision rounds before final delivery so names, dates, and timings are exact.",
  },
  {
    q: "Do you support Urdu wording?",
    a: "Yes. You can switch the site to Urdu and request English, Urdu, or bilingual invitation wording for your event.",
  },
];

function HowItWorksPage() {
  return (
    <StoreLayout>
      <div className="bg-[var(--background)] text-[var(--foreground)]">
        {/* Hero */}
        <section className="page-width pt-16 pb-14 md:pt-24 md:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase text-[var(--muted-foreground)] shadow-sm">
              <Wand2 className="h-3.5 w-3.5 text-[var(--brand-marigold)]" />
              How Milaava Works
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              From your first idea to{" "}
              <em className="font-normal italic text-[var(--brand-rose)]">ready to share</em>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Creating a personal invitation for your wedding, nikkah, mehndi, or family
              gathering takes just four simple steps — guided by our design team from start
              to finish.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90"
              >
                Explore Cards
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/premium-cards"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-6 py-3 text-sm font-medium text-[var(--foreground)] transition hover:border-[var(--foreground)]"
              >
                View Premium Invites
              </Link>
            </div>
          </div>
        </section>

        {/* Steps Timeline */}
        <section className="page-width pb-16 md:pb-24">
          <div className="mx-auto max-w-5xl space-y-6 md:space-y-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 1;
              return (
                <article
                  key={step.number}
                  className="group relative grid gap-6 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm transition hover:shadow-md md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:p-9"
                >
                  <div className="flex items-center gap-4 md:flex-col md:items-center md:gap-2">
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] transition ${
                        isEven
                          ? "bg-[var(--brand-rose)]/10 text-[var(--brand-rose)]"
                          : "bg-[var(--brand-leaf)]/10 text-[var(--brand-leaf)]"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="font-display text-3xl font-semibold tracking-tight text-[var(--muted-foreground)]/60">
                      {step.number}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--brand-marigold)]">
                      {step.subtitle}
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">
                      {step.title}
                    </h2>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                      {step.description}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                      {step.highlights.map((item) => (
                        <li
                          key={item}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--foreground)]/85 sm:text-sm"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-leaf)]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:justify-self-end">
                    <Link
                      to={step.cta.to}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] transition group-hover:border-[var(--foreground)]"
                    >
                      {step.cta.label}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Two Ways To Get Your Card */}
        <section className="page-width pb-16 md:pb-24">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[var(--muted-foreground)]">
                Pricing & Options
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
                Two ways to{" "}
                <em className="font-normal italic text-[var(--brand-rose)]">get your card.</em>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                Build and preview with your own names first. Nothing to pay until you want the
                finished card.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {pricingOptions.map((option) => (
                <div
                  key={option.name}
                  className={`flex flex-col rounded-3xl p-7 shadow-sm transition hover:shadow-md sm:p-9 ${
                    option.featured
                      ? "border-2 border-[var(--brand-leaf)] bg-[var(--card)]"
                      : "border border-[var(--border)] bg-[var(--card)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                          option.featured
                            ? "bg-[var(--brand-leaf)]/12 text-[var(--brand-leaf)]"
                            : "bg-[var(--brand-marigold)]/15 text-[var(--foreground)]"
                        }`}
                      >
                        {option.badge}
                      </span>
                      <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                        {option.name}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-medium tracking-wider uppercase text-[var(--muted-foreground)]">
                        {option.featured ? "Range" : "Flat"}
                      </p>
                      <p className="font-display text-2xl font-semibold text-[var(--foreground)] whitespace-nowrap">
                        {option.price}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {option.description}
                  </p>

                  <ul className="mt-6 flex-1 space-y-3 border-t border-[var(--border)] pt-5">
                    {option.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-snug text-[var(--foreground)]/90"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-leaf)]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={option.to}
                    className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition ${
                      option.featured
                        ? "bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
                        : "border border-[var(--foreground)]/30 bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--foreground)]"
                    }`}
                  >
                    {option.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Format Comparison */}
        <section className="border-y border-[var(--border)] bg-[var(--card)] py-16 md:py-24">
          <div className="page-width">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[var(--muted-foreground)]">
                Choose Your Format
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
                Every celebration, delivered your way
              </h2>
            </div>

            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
              {formats.map((format) => (
                <div
                  key={format.title}
                  className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--background)] p-7"
                >
                  <span className="w-fit rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-[var(--muted-foreground)]">
                    {format.badge}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-semibold">{format.title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {format.description}
                  </p>
                  <ul className="mt-6 space-y-2.5 border-t border-[var(--border)] pt-5">
                    {format.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-leaf)]" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mini FAQ + CTA */}
        <section className="page-width py-16 md:py-24">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[var(--muted-foreground)]">
                Quick Answers
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                Good to know before you order
              </h2>
              <div className="mt-6 space-y-3">
                {quickFaqs.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-4"
                  >
                    <summary className="cursor-pointer list-none font-medium text-[var(--foreground)]">
                      <span className="flex items-center justify-between gap-4">
                        {item.q}
                        <span className="text-lg text-[var(--muted-foreground)] transition group-open:rotate-45">
                          +
                        </span>
                      </span>
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
              <Link
                to="/faq"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground)] underline underline-offset-4 hover:opacity-80"
              >
                Read all FAQs
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--foreground)] p-8 text-[var(--background)] shadow-lg dark:bg-card dark:text-foreground">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-75 dark:text-brand-marigold dark:opacity-100">
                Ready to start?
              </p>
              <h3 className="mt-3 font-display text-3xl font-semibold leading-tight">
                Let’s design your invitation together.
              </h3>
              <p className="mt-3 text-sm leading-relaxed opacity-80 dark:text-muted-foreground dark:opacity-100">
                Browse our ready-to-personalise designs or message us directly on WhatsApp if
                you’d like help picking a package.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--background)] px-5 py-3 text-sm font-medium text-[var(--foreground)] transition hover:opacity-90 dark:bg-brand-marigold dark:text-[oklch(0.15_0.015_30)]"
                >
                  Start Your Order
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="https://wa.me/923457837766"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-medium text-[var(--background)] transition hover:bg-white/10 dark:border-border dark:text-foreground dark:hover:bg-accent"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
