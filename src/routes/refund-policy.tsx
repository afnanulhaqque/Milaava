import { createFileRoute, Link } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead, getBreadcrumbJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    ...createPageHead({
      title: "Refund & Cancellation Policy | Milaava",
      description:
        "Understand Milaava's refund and cancellation policy for custom digital invitation orders, duplicate payments, and revision eligibility.",
      path: "/refund-policy",
      keywords:
        "Milaava refund policy, cancellation policy, digital invitation refund Pakistan",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Refund & Cancellation Policy", path: "/refund-policy" },
          ]),
        ),
      },
    ],
  }),
  component: RefundPolicyPage,
});

const SECTIONS = [
  {
    id: "custom-digital",
    title: "1. Bespoke Digital Products",
    content: [
      "All Milaava invitations are custom-designed digital products tailored to your event details. Because work begins immediately after order confirmation, orders are generally non-refundable once design work has started or a preview has been delivered.",
    ],
  },
  {
    id: "before-design",
    title: "2. Cancellation Before Design Work Begins",
    content: [
      "If you need to cancel an order before our studio starts designing your invitation, please contact us immediately on WhatsApp or email. Eligibility for a partial or full refund will be reviewed on a case-by-case basis.",
    ],
  },
  {
    id: "duplicate-payments",
    title: "3. Duplicate or Accidental Payments",
    content: [
      "Any verified duplicate, accidental, or overpaid transaction will be refunded in full to the original payment method within 7–10 business days after verification.",
    ],
  },
  {
    id: "revisions",
    title: "4. Revisions Instead of Refunds",
    content: [
      "If you spot a minor issue in your preview—such as a date, time, or spelling correction—every package includes complimentary revision rounds as outlined at checkout so we can make it right before final delivery.",
    ],
  },
  {
    id: "how-to-request",
    title: "5. How to Request a Cancellation or Refund",
    content: [
      "Reach out with your order ID and payment details via email at founder@milaava.store or WhatsApp at +92-3317755477. Our Grievance Officer (Afnan Ul Haq) and support team aim to respond within 2–5 business days.",
    ],
  },
];

function RefundPolicyPage() {
  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-12">
        <header className="max-w-3xl space-y-4">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
            <RefreshCw className="h-3.5 w-3.5" />
            Policies &amp; Guidelines
          </p>
          <h1
            className="text-4xl md:text-6xl font-medium leading-[1.06] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[var(--muted-foreground)]">
            Clear rules on cancellations, duplicate payments, and revision rounds for custom
            digital invitations.
          </p>
          <p className="text-xs font-medium text-[var(--muted-foreground)]">
            Last updated: January 2027
          </p>
        </header>

        <div className="space-y-6 max-w-3xl">
          {SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 md:p-8 space-y-3"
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
              {section.id === "how-to-request" && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/contact" className="primary-button">
                    Contact Support
                  </Link>
                  <Link to="/privacy" className="secondary-button">
                    Privacy Policy
                  </Link>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </StoreLayout>
  );
}
