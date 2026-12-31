import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead, getBreadcrumbJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    ...createPageHead({
      title: "Privacy Policy | Milaava",
      description:
        "Learn how Milaava collects, uses, stores, and protects your personal and event data, including cookies, analytics, and your rights under Pakistani law.",
      path: "/privacy",
      keywords:
        "Milaava privacy policy, data protection Pakistan, digital invitation privacy, cookies policy",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy" },
          ]),
        ),
      },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS = [
  {
    id: "overview",
    title: "1. Who We Are",
    content: [
      "Milaava (Legal Business Name: [Your Registered Business Name], City, Pakistan) respects your privacy and is committed to protecting the personal information you share when browsing our website, ordering custom digital invitations, or managing events.",
      "This Privacy Policy explains what information we collect, why we collect it, how we protect it, and what choices you have.",
    ],
  },
  {
    id: "data-collected",
    title: "2. Information We Collect",
    content: [
      "We only collect information necessary to deliver and support our services: your name, email address, phone/WhatsApp number, order details, and the event details you submit for customization (such as names, dates, venues, and guest lists if you use RSVP features).",
      "We do not sell, rent, or trade your personal information or guest lists to third parties.",
    ],
  },
  {
    id: "cookies-analytics",
    title: "3. Cookies & Analytics",
    content: [
      "We use essential storage (such as your theme preference, language preference, and cart state) to keep the site functioning properly.",
      "With your consent via our cookie banner, we may load Google Analytics (when configured) and Microsoft Clarity to understand aggregate site usage and improve user experience. You can decline optional analytics cookies at any time.",
      "We also use Vercel Analytics for privacy-friendly performance and traffic metrics.",
    ],
  },
  {
    id: "third-party",
    title: "4. Third-Party Services",
    content: [
      "Our website may include links or embeds from third parties such as WhatsApp (for direct customer support), Google Fonts, and Google Maps (on event/invitation pages). These services operate under their own privacy policies.",
    ],
  },
  {
    id: "retention",
    title: "5. Data Retention & Security",
    content: [
      "Event details, RSVPs, and uploaded photos are retained only as long as needed to fulfill your order or support your event, after which they may be purged according to our retention schedule (default 30 days after event expiry where applicable).",
      "We implement reasonable technical and organizational measures to safeguard your data against unauthorized access or disclosure.",
    ],
  },
  {
    id: "rights",
    title: "6. Your Rights & Pakistani Law",
    content: [
      "In line with applicable Pakistani laws (including the Electronic Transactions Ordinance, 2002, PECA 2016, and evolving data protection standards), you may request access to, correction of, or deletion of your personal data by contacting us.",
    ],
  },
  {
    id: "grievance",
    title: "7. Grievance Officer & Contact",
    content: [
      "For privacy questions, data deletion requests, or complaints, please contact our Grievance Officer:",
      "Name: Afnan Ul Haq · Email: founder@milaava.store · WhatsApp: +92-3317755477 · Response time: within 2–5 business days",
    ],
  },
];

function PrivacyPage() {
  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-12">
        <header className="max-w-3xl space-y-4">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Policies &amp; Guidelines
          </p>
          <h1
            className="text-4xl md:text-6xl font-medium leading-[1.06] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Privacy Policy
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[var(--muted-foreground)]">
            How Milaava collects, uses, and safeguards your personal and event information.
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
              {section.id === "grievance" && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/contact" className="primary-button">
                    Contact Support
                  </Link>
                  <Link to="/terms" className="secondary-button">
                    Terms &amp; Conditions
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
