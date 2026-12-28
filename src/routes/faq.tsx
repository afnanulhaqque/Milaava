import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  head: () =>
    createPageHead({
      title: "Frequently Asked Questions | Milaava",
      description:
        "Find answers about personalizing invitation cards, WhatsApp sharing, revisions, delivery timelines, and pricing.",
      path: "/faq",
    }),
  component: FAQPage,
});
function FAQPage() {
  const faqs = [
    [
      "How do I personalise a card?",
      "Choose a design or send a custom request with your names, date, venue and preferred colours. Our team prepares the first preview.",
    ],
    [
      "Can I share the card on WhatsApp?",
      "Yes. Every completed design is delivered in a WhatsApp-ready digital format.",
    ],
    [
      "How many revisions are included?",
      "Standard cards include two revision rounds. Additional changes can be quoted separately.",
    ],
    [
      "How long does it take?",
      "Most designs are completed within 2–4 working days, depending on the level of customisation.",
    ],
  ];
  return (
    <StoreLayout>
      <section className="page-width content-page">
        <p className="page-kicker">HELP CENTRE</p>
        <h1>Frequently Asked Questions</h1>
        <div className="faq-list">
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </StoreLayout>
  );
}
