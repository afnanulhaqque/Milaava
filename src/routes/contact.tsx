import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead, getBreadcrumbJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({
    ...createPageHead({
      title: "Contact Milaava | Custom Invitations & Support",
      description:
        "Contact Milaava for custom wedding, Nikkah, and Mehndi digital invitations, order updates, revisions, or studio inquiries via WhatsApp or email.",
      path: "/contact",
      keywords:
        "contact Milaava, Milaava WhatsApp, Milaava email, custom digital invitation support Pakistan, wedding card inquiry",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Contact Us", path: "/contact" },
          ]),
        ),
      },
    ],
  }),
  component: ContactPage,
});

const TOPICS = [
  "Custom Invitation Design",
  "Existing Order & Revisions",
  "Wedding Suite / Package Pricing",
  "WhatsApp & Delivery Support",
  "General Inquiry",
];

function ContactPage() {
  const navigate = useNavigate();
  const [spamError, setSpamError] = useState<string | null>(null);
  const loadedAtRef = useRef<number>(Date.now());

  function submitContactForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSpamError(null);
    const form = new FormData(event.currentTarget);

    // Honeypot check: bots often fill hidden fields
    const honeypot = String(form.get("website") ?? "").trim();
    if (honeypot) {
      return;
    }

    // Timing check: reject instant automated submissions (< 2 seconds)
    if (Date.now() - loadedAtRef.current < 2000) {
      setSpamError("Please take a moment to review your message before submitting.");
      return;
    }

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const topic = String(form.get("topic") ?? "General Inquiry").trim();
    const subject = String(form.get("subject") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const body = `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`;

    window.location.href = `mailto:hello@milaava.pk?subject=${encodeURIComponent(
      `[${topic}] ${subject}`,
    )}&body=${encodeURIComponent(body)}`;
    navigate({ to: "/thank-you" });
  }

  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-12">
        {/* Header */}
        <header className="max-w-3xl space-y-4">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-marigold)]" />
            Contact Us
          </p>
          <h1
            className="text-4xl md:text-6xl font-medium leading-[1.06] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Let&apos;s design something memorable together.
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[var(--muted-foreground)]">
            Have a question about a design, need help with an existing order, or planning a custom
            wedding suite? Reach out via WhatsApp, email, or the inquiry form below.
          </p>
        </header>

        {/* Two-column layout */}
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-8 lg:gap-12 items-start">
          {/* Contact Details */}
          <aside className="space-y-4">
            <a
              href="https://wa.me/923457837766"
              target="_blank"
              rel="noreferrer"
              className="group block rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-2 hover:border-[var(--primary)]/50 transition-colors"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
                <MessageCircle className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                WhatsApp Studio
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">+92 345 7837766</p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Fastest for quick design questions and preview feedback.
              </p>
            </a>

            <a
              href="mailto:hello@milaava.pk"
              className="group block rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-2 hover:border-[var(--primary)]/50 transition-colors"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
                <Mail className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                Email Us
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">hello@milaava.pk</p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Ideal for detailed event schedules, custom briefs, or collaborations.
              </p>
            </a>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 mt-0.5 text-[var(--primary)] shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[var(--foreground)]">Studio Hours</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Monday – Saturday, 10:00 AM – 6:00 PM PKT
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-[var(--border)] pt-4">
                <MapPin className="h-4 w-4 mt-0.5 text-[var(--primary)] shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[var(--foreground)]">Service Area</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Serving families across Pakistan &amp; worldwide digitally.
                  </p>
                </div>
              </div>
              <div className="border-t border-[var(--border)] pt-4">
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Browse Frequently Asked Questions
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Inquiry Form */}
          <form
            onSubmit={submitContactForm}
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 md:p-8 space-y-5 shadow-sm"
          >
            <div className="space-y-1">
              <h2
                className="text-2xl md:text-3xl font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Send us a message
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Fill in your details below and we&apos;ll get back to you promptly.
              </p>
            </div>

            {/* Honeypot spam protection */}
            <div className="hidden" aria-hidden="true">
              <label>
                Website
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="grid gap-1.5 text-xs font-semibold text-[var(--foreground)]">
                Your name
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Ayesha Khan"
                  className="h-11 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 text-sm font-normal focus:border-[var(--primary)] focus:outline-none"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-[var(--foreground)]">
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="ayesha@example.com"
                  className="h-11 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 text-sm font-normal focus:border-[var(--primary)] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="grid gap-1.5 text-xs font-semibold text-[var(--foreground)]">
                Topic
                <select
                  name="topic"
                  defaultValue={TOPICS[0]}
                  className="h-11 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal focus:border-[var(--primary)] focus:outline-none"
                >
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-[var(--foreground)]">
                Subject
                <input
                  name="subject"
                  type="text"
                  required
                  placeholder="Nikkah & Mehndi Suite"
                  className="h-11 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 text-sm font-normal focus:border-[var(--primary)] focus:outline-none"
                />
              </label>
            </div>

            <label className="grid gap-1.5 text-xs font-semibold text-[var(--foreground)]">
              Message
              <textarea
                name="message"
                rows={5}
                required
                placeholder="Tell us about your event date, preferred style, or order number..."
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 text-sm font-normal focus:border-[var(--primary)] focus:outline-none resize-y"
              />
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[var(--muted-foreground)] cursor-pointer">
              <input
                type="checkbox"
                name="consent"
                required
                className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
              />
              <span>
                I agree to the{" "}
                <Link to="/terms" className="text-[var(--primary)] underline">
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-[var(--primary)] underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button type="submit" className="primary-button inline-flex items-center gap-2">
                <Send className="h-4 w-4" />
                Send message
              </button>
              <p className="text-xs text-[var(--muted-foreground)]">
                Typically replies within 1 business day.
              </p>
            </div>

            {spamError && (
              <p
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
                role="alert"
              >
                {spamError}
              </p>
            )}
          </form>
        </div>
      </div>
    </StoreLayout>
  );
}
