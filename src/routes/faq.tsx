import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, HelpCircle, MessageCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead, getBreadcrumbJsonLd, getFaqJsonLd } from "@/lib/seo";

type FaqCategory = "All" | "Ordering" | "Design & Revisions" | "Delivery" | "Payments";

interface FaqItem {
  category: Exclude<FaqCategory, "All">;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Ordering",
    question: "How do I personalize a digital invitation card on Milaava?",
    answer:
      "Choose your favorite design from our collection, select a package, and enter your event details—including names, dates, times, venue addresses, dress codes, and optional bilingual text. Our studio prepares a custom preview for you to review.",
  },
  {
    category: "Ordering",
    question: "Can I order invitations for multiple wedding functions?",
    answer:
      "Yes. You can order coordinated suites covering Nikkah, Mehndi, Barat, Walima, Dholki, and Engagement events so every card shares a cohesive visual style.",
  },
  {
    category: "Ordering",
    question: "Do you support Urdu and English invitations?",
    answer:
      "Yes. We support English, Urdu, and bilingual English–Urdu invitations, including Arabic verses, bismillah headers, and custom family greetings.",
  },
  {
    category: "Design & Revisions",
    question: "How many revision rounds are included?",
    answer:
      "Standard digital invitation orders include two complimentary revision rounds for text corrections, date or venue updates, and minor layout refinements. Additional revisions or full redesigns can be requested separately.",
  },
  {
    category: "Design & Revisions",
    question: "Will I see a preview before my final card is delivered?",
    answer:
      "Yes. Every custom card goes through a proof approval stage. Final high-resolution files are only released after you review and approve the preview.",
  },
  {
    category: "Design & Revisions",
    question: "Can I customize colors or request a completely new design?",
    answer:
      "Minor palette adjustments are available on select designs. For a fully bespoke invitation tailored to your wedding theme or outfit, reach out to our studio through the Contact page or WhatsApp.",
  },
  {
    category: "Delivery",
    question: "How long does it take to receive my invitation?",
    answer:
      "Most digital previews are delivered within 24–72 hours (typically 2–4 working days for full completion), depending on package complexity and how quickly you approve the proof.",
  },
  {
    category: "Delivery",
    question: "Can I share my Milaava card on WhatsApp and social media?",
    answer:
      "Yes. Every completed invitation is delivered in crisp, WhatsApp-ready high-resolution digital formats that look sharp on phones, tablets, email, and social media.",
  },
  {
    category: "Delivery",
    question: "Can I also print my digital invitation?",
    answer:
      "Yes. High-resolution print-ready files are available on eligible packages so you can share digitally and print keepsake copies for close family.",
  },
  {
    category: "Payments",
    question: "How do I pay for my order?",
    answer:
      "Once you place your order, checkout shows the available payment options and confirmation instructions. Design work begins as soon as your payment is verified.",
  },
  {
    category: "Payments",
    question: "What is your refund or cancellation policy?",
    answer:
      "Because each invitation is custom-made for your event, orders are generally non-refundable once design work or a preview has started. Verified duplicate payments are refunded in full.",
  },
];

const CATEGORIES: FaqCategory[] = [
  "All",
  "Ordering",
  "Design & Revisions",
  "Delivery",
  "Payments",
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    ...createPageHead({
      title: "FAQs — Digital Invitations, Revisions & Delivery | Milaava",
      description:
        "Find clear answers about customizing Milaava digital invitation cards, bilingual Urdu/English support, WhatsApp sharing, revision rounds, turnaround times, and payments.",
      path: "/faq",
      keywords:
        "Milaava FAQ, digital invitation questions, WhatsApp wedding card FAQ, Nikkah e-invite revisions, custom invitation turnaround time Pakistan",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(getFaqJsonLd(FAQ_ITEMS)),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQs", path: "/faq" },
          ]),
        ),
      },
    ],
  }),
  component: FAQPage,
});

function FAQPage() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("All");
  const [query, setQuery] = useState("");
  const [openQuestion, setOpenQuestion] = useState<string | null>(FAQ_ITEMS[0]?.question ?? null);

  const filteredFaqs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !normalized ||
        item.question.toLowerCase().includes(normalized) ||
        item.answer.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <StoreLayout>
      <div className="page-width py-14 md:py-20 space-y-12">
        {/* Header */}
        <header className="max-w-3xl space-y-5">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
            <HelpCircle className="h-3.5 w-3.5" />
            Help Centre
          </p>
          <h1
            className="text-4xl md:text-6xl font-medium leading-[1.06] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Frequently Asked Questions
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[var(--muted-foreground)]">
            Everything you need to know about personalizing your invitation, requesting revisions,
            WhatsApp sharing, delivery timelines, and payments.
          </p>
        </header>

        {/* Search + Filter Controls */}
        <section className="space-y-4">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. WhatsApp, Urdu, revisions, refund)..."
              aria-label="Search frequently asked questions"
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors border ${
                    isActive
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                      : "bg-[var(--card)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* Accordion List */}
        <section className="max-w-3xl space-y-3" aria-label="FAQ answers">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center space-y-2">
              <p className="text-base font-medium text-[var(--foreground)]">
                No matching questions found.
              </p>
              <p className="text-sm text-[var(--muted-foreground)]">
                Try a different keyword or reach out to our studio team directly.
              </p>
            </div>
          ) : (
            filteredFaqs.map((item) => {
              const isOpen = openQuestion === item.question;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border bg-[var(--card)] transition-colors ${
                    isOpen ? "border-[var(--primary)]/40" : "border-[var(--border)]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenQuestion(isOpen ? null : item.question)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
                        {item.category}
                      </span>
                      <h2 className="text-base md:text-lg font-medium text-[var(--foreground)]">
                        {item.question}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[var(--muted-foreground)] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[var(--primary)]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-0 text-sm md:text-[0.95rem] leading-relaxed text-[var(--muted-foreground)] border-t border-[var(--border)]/60">
                      <p className="pt-4">{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>

        {/* Still have questions */}
        <section className="rounded-2xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--secondary)_50%,var(--card))] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2
              className="text-2xl md:text-3xl font-medium"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Still have a question?
            </h2>
            <p className="text-sm md:text-base text-[var(--muted-foreground)]">
              Our team is happy to help with custom suites, urgent timelines, or order updates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="primary-button">
              Contact Us
            </Link>
            <a
              href="https://wa.me/923457837766"
              target="_blank"
              rel="noreferrer"
              className="secondary-button inline-flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
