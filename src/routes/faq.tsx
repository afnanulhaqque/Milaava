import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/Storefront";
import { createPageHead, getFaqJsonLd } from "@/lib/seo";

const FAQ_ITEMS = [
  {
    question: "How do I personalise a card?",
    answer:
      "Choose a design or send a custom request with your names, date, venue and preferred colours. Our team prepares the first preview.",
  },
  {
    question: "Can I share the card on WhatsApp?",
    answer: "Yes. Every completed design is delivered in a WhatsApp-ready digital format.",
  },
  {
    question: "How many revisions are included?",
    answer: "Standard cards include two revision rounds. Additional changes can be quoted separately.",
  },
  {
    question: "How long does it take?",
    answer:
      "Most designs are completed within 2–4 working days, depending on the level of customisation.",
  },
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    ...createPageHead({
      title: "Frequently Asked Questions | Milaava",
      description:
        "Find answers about personalizing invitation cards, WhatsApp sharing, revisions, delivery timelines, and pricing.",
      path: "/faq",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(getFaqJsonLd(FAQ_ITEMS)),
      },
    ],
  }),
  component: FAQPage,
});
function FAQPage() {
  return (
    <StoreLayout>
      <section className="page-width content-page">
        <p className="page-kicker">HELP CENTRE</p>
        <h1>Frequently Asked Questions</h1>
        <div className="faq-list">
          {FAQ_ITEMS.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </StoreLayout>
  );
}
