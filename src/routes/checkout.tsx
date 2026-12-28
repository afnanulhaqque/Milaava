import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { createOrderId, saveOrderRemote, type PaymentMethod } from "@/data/orders";
import { products } from "@/data/products";
import { readList, writeList } from "@/data/store";
import {
  additionalServices,
  getAdditionalServicePrice,
  getPackagePrice,
} from "@/data/order-options";
import { eventCategories } from "@/data/event-categories";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/checkout")({
  head: () =>
    createPageHead({
      title: "Checkout | Milaava",
      path: "/checkout",
      noindex: true,
    }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank-transfer");
  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    whatsapp: "",
  });
  const [eventDetails, setEventDetails] = useState({
    names: "",
    eventType: "Wedding",
    date: "",
    venue: "",
  });
  const ids = readList("mim-cart");
  const items = products.filter((product) => ids.includes(product.id));
  const selection = (() => {
    try {
      return JSON.parse(localStorage.getItem("mim-cart-selection") ?? "{}") as Record<
        string,
        {
          format: "Digital" | "Printed";
          packageName: string;
          language: string;
          customizations: string[];
        }
      >;
    } catch {
      return {};
    }
  })();
  const initialServices = Array.from(
    new Set(items.flatMap((item) => selection[item.id]?.customizations ?? [])),
  );
  const [selectedServices, setSelectedServices] = useState<string[]>(initialServices);
  const orderFormat = items.find((item) => selection[item.id]?.format === "Printed")
    ? "Printed"
    : "Digital";
  const itemTotal = items.reduce((sum, item) => {
    const choice = selection[item.id];
    return (
      sum +
      item.price +
      getPackagePrice(choice?.packageName) +
      (choice?.format === "Printed" ? 1800 : 0)
    );
  }, 0);
  const additionalServicesTotal = selectedServices.reduce(
    (sum, name) => sum + getAdditionalServicePrice(name),
    0,
  );
  const total = itemTotal + additionalServicesTotal;

  function toggleService(name: string) {
    setSelectedServices((current) =>
      current.includes(name) ? current.filter((service) => service !== name) : [...current, name],
    );
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const order = {
      id: createOrderId(),
      createdAt: new Date().toISOString(),
      customer: {
        fullName: String(formData.get("fullName")),
        email: String(formData.get("email")),
        phone: String(formData.get("phone")),
        whatsapp: String(formData.get("whatsapp")),
      },
      event: {
        names: String(formData.get("eventNames")),
        eventType: String(formData.get("eventType")),
        date: String(formData.get("eventDate")),
        venue: String(formData.get("venue")),
      },
      additionalServices: selectedServices,
      paymentMethod,
      items: items.map(({ id, name, price }) => ({
        id,
        name,
        price:
          price +
          getPackagePrice(selection[id]?.packageName) +
          (selection[id]?.format === "Printed" ? 1800 : 0),
        format: selection[id]?.format ?? "Digital",
        packageName: selection[id]?.packageName ?? "Premium",
      })),
      total,
      paymentStatus: "pending" as const,
      format: orderFormat,
      status: "Pending Payment" as const,
      revisionLimit:
        selection[items[0]?.id]?.packageName === "Basic"
          ? 1
          : selection[items[0]?.id]?.packageName === "Luxury"
            ? 3
            : 2,
      revisionsUsed: 0,
      revisionRequests: [],
    };

    await saveOrderRemote(order);
    writeList("mim-cart", []);
    localStorage.removeItem("mim-cart-selection");
    void navigate({ to: "/payment" });
  }

  return (
    <StoreLayout>
      <section className="page-width checkout-page">
        <div className="checkout-form">
          <p className="page-kicker">SECURE CHECKOUT</p>
          <h1>Complete your order</h1>
          {items.length === 0 ? (
            <div className="empty-state">
              <h2>Your cart is empty</h2>
              <Link to="/cart" className="primary-button">
                Return to cart
              </Link>
            </div>
          ) : (
            <form onSubmit={submitOrder}>
              <h2 className="checkout-section-title">Customer details</h2>
              <label>
                Full name
                <input
                  name="fullName"
                  autoComplete="name"
                  required
                  placeholder="Your full name"
                  value={customer.fullName}
                  onChange={(e) =>
                    setCustomer((current) => ({ ...current, fullName: e.target.value }))
                  }
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  autoComplete="email"
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer((current) => ({ ...current, email: e.target.value }))
                  }
                />
              </label>
              <label>
                Phone number
                <input
                  name="phone"
                  autoComplete="tel"
                  required
                  type="tel"
                  placeholder="+92 300 0000000"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((current) => ({ ...current, phone: e.target.value }))
                  }
                />
              </label>
              <label>
                WhatsApp number
                <input
                  name="whatsapp"
                  required
                  type="tel"
                  placeholder="+92 300 0000000"
                  value={customer.whatsapp}
                  onChange={(e) =>
                    setCustomer((current) => ({ ...current, whatsapp: e.target.value }))
                  }
                />
              </label>
              <h2 className="checkout-section-title">Event information</h2>
              <label>
                Names or title
                <input
                  name="eventNames"
                  required
                  placeholder="Ayesha & Hamza"
                  value={eventDetails.names}
                  onChange={(e) =>
                    setEventDetails((current) => ({ ...current, names: e.target.value }))
                  }
                />
              </label>
              <div className="checkout-event-grid">
                <label>
                  Event type
                  <select
                    name="eventType"
                    value={eventDetails.eventType}
                    onChange={(e) =>
                      setEventDetails((current) => ({ ...current, eventType: e.target.value }))
                    }
                  >
                    {eventCategories.map((category) => (
                      <optgroup key={category.name} label={category.name}>
                        {category.events.map((eventName) => (
                          <option key={eventName}>{eventName}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label>
                  Event date
                  <input
                    name="eventDate"
                    required
                    placeholder="22 October 2027"
                    value={eventDetails.date}
                    onChange={(e) =>
                      setEventDetails((current) => ({ ...current, date: e.target.value }))
                    }
                  />
                </label>
              </div>
              <label>
                Venue
                <input
                  name="venue"
                  required
                  placeholder="The Garden Courtyard"
                  value={eventDetails.venue}
                  onChange={(e) =>
                    setEventDetails((current) => ({ ...current, venue: e.target.value }))
                  }
                />
              </label>
              <h2 className="checkout-section-title">Additional services</h2>
              <div className="checkout-services">
                {additionalServices.map((service) => (
                  <label
                    className={`checkout-service${selectedServices.includes(service.name) ? " is-selected" : ""}`}
                    key={service.name}
                  >
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(service.name)}
                      onChange={() => toggleService(service.name)}
                    />
                    <span>{service.name}</span>
                    <strong>
                      {service.price ? `+PKR ${service.price.toLocaleString()}` : "Included"}
                    </strong>
                  </label>
                ))}
              </div>
              <fieldset className="payment-methods">
                <legend>Payment options for Pakistan</legend>
                {(
                  [
                    ["bank-transfer", "Bank transfer"],
                    ["easypaisa", "Easypaisa"],
                    ["jazzcash", "JazzCash"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    className={`payment-option${paymentMethod === value ? " is-selected" : ""}`}
                    key={value}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={value}
                      checked={paymentMethod === value}
                      onChange={() => setPaymentMethod(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
                <div className="gateway-option" aria-disabled="true">
                  <span>Online payment gateway</span>
                  <small>Coming soon</small>
                </div>
              </fieldset>
              <p className="checkout-payment-note">
                Payments are not processed or verified on this demo checkout. Your order will remain
                pending until a payment method is connected and confirmed.
              </p>
              <button type="submit" className="primary-button">
                Create order
              </button>
            </form>
          )}
        </div>
        <aside className="checkout-summary">
          <h2>Order summary</h2>
          <div className="summary-card-design">
            <span>Selected card design</span>
            {items.map((item) => (
              <strong key={item.id}>{item.name}</strong>
            ))}
          </div>
          {items.map((item) => {
            const choice = selection[item.id];
            return (
              <div className="summary-line" key={item.id}>
                <span>
                  <b>{choice?.packageName ?? "Premium"} package</b>
                  {choice?.format ?? "Digital"} · {item.category}
                </span>
                <strong>
                  PKR{" "}
                  {(
                    item.price +
                    getPackagePrice(choice?.packageName) +
                    (choice?.format === "Printed" ? 1800 : 0)
                  ).toLocaleString()}
                </strong>
              </div>
            );
          })}
          <div className="summary-details">
            <span>Customer</span>
            <strong>{customer.fullName || "Not entered"}</strong>
            <small>{customer.email || "Email not entered"}</small>
            <small>{customer.phone || "Phone not entered"}</small>
          </div>
          <div className="summary-details">
            <span>Event information</span>
            <strong>{eventDetails.names || "Names not entered"}</strong>
            <small>{eventDetails.eventType}</small>
            <small>{eventDetails.date || "Date not entered"}</small>
            <small>{eventDetails.venue || "Venue not entered"}</small>
          </div>
          <div className="summary-details">
            <span>Additional services</span>
            <strong>
              {selectedServices.length ? selectedServices.join(", ") : "None selected"}
            </strong>
          </div>
          <div className="summary-details">
            <span>Delivery type</span>
            <strong>{orderFormat}</strong>
            <small>
              {orderFormat === "Printed"
                ? "Production and courier delivery"
                : "Digital file via WhatsApp / email"}
            </small>
          </div>
          {additionalServicesTotal > 0 && (
            <div className="summary-line">
              <span>Additional services</span>
              <strong>PKR {additionalServicesTotal.toLocaleString()}</strong>
            </div>
          )}
          <div className="checkout-total">
            <span>Total payable amount</span>
            <strong>PKR {total.toLocaleString()}</strong>
          </div>
        </aside>
      </section>
    </StoreLayout>
  );
}
