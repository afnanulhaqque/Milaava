import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, CreditCard, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { readOrder, updateOrderRemote, type CheckoutOrder } from "@/data/orders";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/payment")({
  head: () =>
    createPageHead({
      title: "Payment | Milaava",
      path: "/payment",
      noindex: true,
    }),
  component: PaymentPage,
});

function PaymentPage() {
  const navigate = useNavigate();
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [transactionReference, setTransactionReference] = useState("");

  useEffect(() => {
    setOrder(readOrder());
    setLoaded(true);
  }, []);

  async function confirmPayment() {
    if (!order) return;
    const updated = await updateOrderRemote(order.id, {
      status: "Payment Verification",
      transactionReference: transactionReference.trim(),
    });
    if (updated) {
      void navigate({ to: "/order-confirmation" });
    }
  }

  if (!loaded) {
    return (
      <StoreLayout>
        <section className="page-width simple-page">
          <p>Loading payment details…</p>
        </section>
      </StoreLayout>
    );
  }

  if (!order) {
    return (
      <StoreLayout>
        <section className="page-width simple-page">
          <div className="empty-state">
            <AlertCircle />
            <h1>No order ready for payment</h1>
            <p>Complete checkout before continuing to payment.</p>
            <Link to="/cart" className="primary-button">
              Return to cart
            </Link>
          </div>
        </section>
      </StoreLayout>
    );
  }

  const method = order.paymentMethod.replace("-", " ");

  return (
    <StoreLayout>
      <section className="page-width simple-page payment-page">
        <p className="page-kicker">PAYMENT</p>
        <h1>Confirm your payment</h1>
        <p>Use the details below, then submit your payment for studio verification.</p>
        <div className="payment-summary">
          <div>
            <CreditCard />
            <span>Payment method</span>
            <strong>{method}</strong>
          </div>
          <div>
            <ShieldCheck />
            <span>Order number</span>
            <strong>{order.id}</strong>
          </div>
          <div>
            <span>Amount payable</span>
            <strong>PKR {order.total.toLocaleString()}</strong>
          </div>
        </div>
        <div className="payment-instructions">
          <h2>Payment instructions</h2>
          <p>
            Transfer the total amount using your selected method and keep the transaction reference.
            This demo does not process payments automatically.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              confirmPayment();
            }}
          >
            <label>
              Transaction reference
              <input
                value={transactionReference}
                onChange={(event) => setTransactionReference(event.target.value)}
                placeholder="Enter your bank or wallet reference"
                required
              />
            </label>
            <button
              type="submit"
              className="primary-button"
              disabled={!transactionReference.trim()}
            >
              Submit payment for verification
            </button>
          </form>
        </div>
      </section>
    </StoreLayout>
  );
}
