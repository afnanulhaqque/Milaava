import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Clock3, Download, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { getOrderStatus, readOrder, type CheckoutOrder } from "@/data/orders";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/order-success")({
  head: () =>
    createPageHead({
      title: "Order Confirmed | Milaava",
      path: "/order-success",
      noindex: true,
    }),
  component: OrderSuccessPage,
});

export function OrderSuccessPage() {
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [orderLoaded, setOrderLoaded] = useState(false);

  useEffect(() => {
    setOrder(readOrder());
    setOrderLoaded(true);
  }, []);

  if (!orderLoaded) {
    return (
      <StoreLayout>
        <section className="page-width order-success" aria-live="polite">
          <p>Loading order confirmation…</p>
        </section>
      </StoreLayout>
    );
  }

  if (!order) {
    return (
      <StoreLayout>
        <section className="page-width order-success">
          <AlertCircle />
          <p className="page-kicker">NO RECENT ORDER</p>
          <h1>We couldn't find your order</h1>
          <p>Start checkout from your cart to see your order confirmation here.</p>
          <Link to="/cart" className="primary-button">
            Return to cart
          </Link>
        </section>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <section className="page-width order-success">
        <Clock3 />
        <p className="page-kicker">ORDER RECEIVED</p>
        <h1>Thank you, {order.customer.fullName}</h1>
        <p className="order-payment-status">
          <strong>
            <AlertCircle /> {getOrderStatus(order)}
          </strong>
          {getOrderStatus(order) === "Pending Payment"
            ? "Your order is saved, but payment has not been processed or verified."
            : "The latest status for your order is shown below."}
        </p>
        <div className="order-receipt">
          <div className="receipt-heading">
            <div>
              <p className="page-kicker">ORDER RECEIPT</p>
              <h2>{order.id}</h2>
            </div>
            <span>Payment receipt available after payment verification</span>
          </div>
          <div className="receipt-customer">
            <span>{order.customer.email}</span>
            <span>Phone: {order.customer.phone}</span>
            <span>WhatsApp: {order.customer.whatsapp}</span>
            <span>Payment method: {order.paymentMethod.replace("-", " ")}</span>
          </div>
          {order.event && (
            <div className="receipt-customer">
              <strong>{order.event.names}</strong>
              <span>{order.event.eventType}</span>
              <span>{order.event.date}</span>
              <span>{order.event.venue}</span>
            </div>
          )}
          {order.additionalServices?.length ? (
            <p className="receipt-delivery">
              Additional services: {order.additionalServices.join(", ")}
            </p>
          ) : null}
          <h3>Order summary</h3>
          {order.items.map((item) => (
            <div className="receipt-item" key={item.id}>
              <span>{item.name}</span>
              <strong>PKR {item.price.toLocaleString()}</strong>
            </div>
          ))}
          <div className="receipt-total">
            <span>Total</span>
            <strong>PKR {order.total.toLocaleString()}</strong>
          </div>
          <p className="receipt-delivery">
            <CheckCircle2 />
            {order.format === "Printed"
              ? "Production and courier delivery begin after payment confirmation"
              : "Final delivery follows design approval"}
          </p>
          {order.format !== "Printed" && (
            <div className="receipt-final-delivery">
              <Download />
              <div>
                <strong>Final digital files</strong>
                <p>
                  High-resolution JPG, PDF when included, and animated invitation where included.
                </p>
              </div>
              <a
                href={`https://wa.me/${order.customer.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="outline-button"
              >
                <MessageCircle /> WhatsApp
              </a>
            </div>
          )}
        </div>
        <div className="success-actions">
          <Link to="/track-order" className="primary-button">
            Track order
          </Link>
          <Link to="/shop" className="outline-button">
            Continue shopping
          </Link>
        </div>
      </section>
    </StoreLayout>
  );
}
