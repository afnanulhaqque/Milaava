import { createFileRoute, Link } from "@tanstack/react-router";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    createPageHead({
      title: "Terms & Conditions | Milaava",
      description:
        "Read Milaava's terms and conditions covering custom invitation orders, revisions, payments, delivery, and privacy.",
      path: "/terms",
    }),
  component: TermsPage,
});

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    content: [
      "By accessing Milaava, placing an order, or using our digital invitation and event management services, you agree to be bound by these Terms & Conditions. If you do not agree with any part of these terms, please refrain from using our services.",
    ],
  },
  {
    id: "custom-designs",
    title: "2. Custom Designs & Order Confirmation",
    content: [
      "All Milaava invitations are custom-prepared using the names, dates, venues, messages, and event details you submit at checkout or during customization.",
      "An order is considered confirmed once payment has been verified. Because each design is tailored individually, please review your order summary and package inclusions carefully before proceeding.",
    ],
  },
  {
    id: "accuracy",
    title: "3. Information Accuracy",
    content: [
      "You are responsible for ensuring the accuracy of all text provided for your invitation—including spelling of names, dates, times, venue addresses, RSVP contacts, and any bilingual (English/Urdu) content.",
      "While our team takes great care during formatting, Milaava cannot be held liable for errors present in the approved final preview that originated from submitted details or passed your final review.",
    ],
  },
  {
    id: "pricing-payments",
    title: "4. Pricing & Payments",
    content: [
      "All prices listed on Milaava are stated clearly on each product and package page. Full payment must be completed and confirmed before design work begins.",
      "Milaava reserves the right to update prices, packages, or promotional offers at any time. Changes do not affect orders that have already been confirmed and paid.",
    ],
  },
  {
    id: "revisions",
    title: "5. Revisions & Approvals",
    content: [
      "Each package includes a specific number of complimentary revision rounds as outlined at the time of purchase. Revisions cover minor edits such as text corrections, date/time updates, or small layout adjustments.",
      "Major redesign requests, switching to a different template after work has started, or revision requests beyond your package allowance may incur an additional fee.",
      "Final files are released only after you approve your preview.",
    ],
  },
  {
    id: "delivery",
    title: "6. Delivery & Turnaround Times",
    content: [
      "Digital invitations are delivered in share-ready formats through your Milaava account, WhatsApp, or email. No physical cards are shipped unless explicitly specified in a custom arrangement.",
      "Estimated turnaround times vary by package complexity, current order volume, and how quickly previews are reviewed and approved.",
    ],
  },
  {
    id: "refunds",
    title: "7. Refunds & Cancellations",
    content: [
      "Because our products are bespoke digital creations, orders are generally non-refundable once design work has begun or a preview has been delivered.",
      "If you request a cancellation before design work starts, refund eligibility will be reviewed on a case-by-case basis. Any duplicate or accidental payments verified by our team will be refunded in full.",
    ],
  },
  {
    id: "ip-usage",
    title: "8. Intellectual Property & Usage Rights",
    content: [
      "All base templates, illustrations, layouts, typography compositions, and brand assets remain the intellectual property of Milaava.",
      "Upon full payment and delivery, you are granted a personal, non-exclusive license to share your finalized invitation with guests for your event (via WhatsApp, email, social media, or personal printing). Reselling, redistributing, or claiming our designs as your own work is not permitted.",
    ],
  },
  {
    id: "privacy",
    title: "9. Privacy & Event Data",
    content: [
      "Information you share—including contact details, event schedules, and guest lists—is used solely to create, deliver, and support your order. We do not sell your personal information to third parties.",
      "For event pages with RSVPs or QR check-ins, please ensure you only upload guest information you have permission to share.",
    ],
  },
  {
    id: "liability",
    title: "10. Limitation of Liability",
    content: [
      "Milaava strives to deliver reliable, high-quality digital products. However, we are not responsible for delays caused by third-party messaging platforms (such as WhatsApp or email providers), device compatibility issues, or circumstances beyond our reasonable control.",
    ],
  },
  {
    id: "contact",
    title: "11. Questions & Support",
    content: [
      "If you have any questions about these Terms & Conditions, an existing order, or a custom request, our studio team is happy to help.",
    ],
  },
];

function TermsPage() {
  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-12">
        {/* Header */}
        <header className="max-w-3xl space-y-4 border-b border-[var(--border)] pb-8">
          <p className="page-kicker !m-0">POLICIES AND RULES</p>
          <h1
            className="text-4xl md:text-5xl font-medium tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Terms &amp; Conditions
          </h1>
          <p className="text-sm md:text-base leading-relaxed text-[var(--muted-foreground)]">
            Please read these terms carefully before ordering a custom digital invitation or using
            Milaava&apos;s event tools. These guidelines keep every project clear, fair, and
            stress-free for both you and our studio.
          </p>
          <p className="text-xs font-medium text-[var(--muted-foreground)]">
            Last updated: December 2026
          </p>
        </header>

        {/* Layout: TOC + Content */}
        <div className="grid lg:grid-cols-[260px_1fr] gap-10 lg:gap-14 items-start">
          {/* Table of Contents */}
          <aside className="lg:sticky lg:top-24 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
              On this page
            </p>
            <nav aria-label="Terms sections" className="flex flex-col space-y-1.5">
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="text-xs leading-snug text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors py-0.5"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </aside>

          {/* Policy Sections */}
          <div className="space-y-10 max-w-3xl">
            {SECTIONS.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 space-y-3 border-b border-[var(--border)] pb-8 last:border-b-0"
              >
                <h2
                  className="text-xl md:text-2xl font-medium text-[var(--foreground)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.content.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-sm md:text-[0.95rem] leading-relaxed text-[var(--muted-foreground)]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.id === "contact" && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link to="/contact" className="primary-button">
                      Contact Support
                    </Link>
                    <Link to="/faq" className="secondary-button">
                      Visit FAQ
                    </Link>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
