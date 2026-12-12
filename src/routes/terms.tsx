import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/Storefront";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms & Conditions | Moments In Motion" }] }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <StoreLayout>
      <section className="page-width content-page">
        <p className="page-kicker">POLICIES AND RULES</p>
        <h1>Terms &amp; Conditions</h1>
        <div className="terms-copy">
          <h2>Custom designs</h2>
          <p>All invitations are custom-made after order confirmation. Approval is required before final delivery.</p>
          <h2>Revisions</h2>
          <p>Revision allowances depend on the selected package. Further changes may incur an additional charge.</p>
          <h2>Payments and refunds</h2>
          <p>Payment must be confirmed before design work begins. Refund eligibility is assessed on a case-by-case basis.</p>
          <h2>Delivery</h2>
          <p>Digital orders are delivered through WhatsApp or email. Delivery times vary by package and revision requests.</p>
        </div>
      </section>
    </StoreLayout>
  );
}
