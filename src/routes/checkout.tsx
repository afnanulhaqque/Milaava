import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import {
  createOrderId,
  saveOrderRemote,
  type PaymentMethod,
  type PremiumOrderTimelineItem,
} from "@/data/orders";
import { products } from "@/data/products";
import { getPremiumThemes } from "@/data/premium-invites";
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
  const premiumThemes = getPremiumThemes();
  const activePremiumTheme = items
    .map((item) => premiumThemes.find((theme) => theme.productId === item.id))
    .find((theme): theme is NonNullable<typeof theme> => Boolean(theme));
  const isPremiumOrder = Boolean(activePremiumTheme);

  const [premiumDetails, setPremiumDetails] = useState(() => {
    const theme = activePremiumTheme;
    return {
      cardTitle: theme?.name ?? "",
      badgeLabel: theme?.badge ?? "",
      price: theme ? String(theme.price) : "",
      tagline: theme?.tagline ?? "",
      partner1Name: theme?.defaultData.couple[0] ?? "",
      partner2Name: theme?.defaultData.couple[1] ?? "",
      partner1Parents: theme?.defaultData.parents[0] ?? "",
      partner2Parents: theme?.defaultData.parents[1] ?? "",
      occasionHeading: theme?.defaultData.occasionHeading ?? "The Wedding Of",
      invitationCopy:
        theme?.defaultData.occasionCopy ??
        "cordially invite you to join the wedding ceremony on",
      eventDateTime: theme?.defaultData.date
        ? theme.defaultData.date.slice(0, 16)
        : "",
      venueName: theme?.defaultData.venue ?? "",
      address: theme?.defaultData.address ?? "",
      contactPhone: theme?.defaultData.phone ?? "",
      dressCode: theme?.defaultData.dressCode ?? "",
      countdownColor: theme?.palette.countdownBg ?? "#254996",
      buttonColor: theme?.palette.buttonBg ?? "#254996",
      goldAccentColor: theme?.palette.accentGold ?? "#c47d64",
    };
  });

  const [premiumTimeline, setPremiumTimeline] = useState<PremiumOrderTimelineItem[]>(() => {
    if (!activePremiumTheme) return [];
    return activePremiumTheme.defaultData.timeline.map((item) =>
      Array.isArray(item)
        ? { time: item[0], title: item[1], subtitle: "" }
        : { time: item.time, title: item.title, subtitle: item.subtitle ?? "" },
    );
  });

  function updateTimelineRow(
    index: number,
    field: keyof PremiumOrderTimelineItem,
    value: string,
  ) {
    setPremiumTimeline((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function addTimelineRow() {
    setPremiumTimeline((prev) => [...prev, { time: "", title: "", subtitle: "" }]);
  }

  function removeTimelineRow(index: number) {
    setPremiumTimeline((prev) => prev.filter((_, i) => i !== index));
  }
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
      event: isPremiumOrder
        ? {
            names: `${premiumDetails.partner1Name} & ${premiumDetails.partner2Name}`.trim(),
            eventType: activePremiumTheme?.category ?? "Wedding",
            date: premiumDetails.eventDateTime,
            venue: `${premiumDetails.venueName}${premiumDetails.address ? `, ${premiumDetails.address}` : ""}`,
          }
        : {
            names: String(formData.get("eventNames")),
            eventType: String(formData.get("eventType")),
            date: String(formData.get("eventDate")),
            venue: String(formData.get("venue")),
          },
      premiumDetails: isPremiumOrder
        ? {
            ...premiumDetails,
            price: Number(premiumDetails.price) || activePremiumTheme?.price || 0,
            timeline: premiumTimeline.filter(
              (row) => row.time.trim() || row.title.trim() || row.subtitle.trim(),
            ),
          }
        : undefined,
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
              {isPremiumOrder ? (
                <>
                  <h2 className="checkout-section-title">Premium card details</h2>
                  <div className="checkout-event-grid">
                    <label>
                      Card Title
                      <input
                        name="cardTitle"
                        required
                        value={premiumDetails.cardTitle}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, cardTitle: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Badge Label
                      <input
                        name="badgeLabel"
                        value={premiumDetails.badgeLabel}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, badgeLabel: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <div className="checkout-event-grid">
                    <label>
                      Price (PKR)
                      <input
                        name="cardPrice"
                        type="number"
                        value={premiumDetails.price}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, price: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Contact Phone
                      <input
                        name="contactPhone"
                        value={premiumDetails.contactPhone}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, contactPhone: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Card Tagline
                    <input
                      name="cardTagline"
                      value={premiumDetails.tagline}
                      onChange={(e) =>
                        setPremiumDetails((current) => ({ ...current, tagline: e.target.value }))
                      }
                    />
                  </label>
                  <div className="checkout-event-grid">
                    <label>
                      Partner 1 Name
                      <input
                        name="partner1Name"
                        required
                        value={premiumDetails.partner1Name}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, partner1Name: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Partner 2 Name
                      <input
                        name="partner2Name"
                        required
                        value={premiumDetails.partner2Name}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, partner2Name: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <div className="checkout-event-grid">
                    <label>
                      Partner 1 Parents
                      <input
                        name="partner1Parents"
                        value={premiumDetails.partner1Parents}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, partner1Parents: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Partner 2 Parents
                      <input
                        name="partner2Parents"
                        value={premiumDetails.partner2Parents}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, partner2Parents: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <div className="checkout-event-grid">
                    <label>
                      Occasion Heading
                      <input
                        name="occasionHeading"
                        value={premiumDetails.occasionHeading}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, occasionHeading: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Event Date &amp; Time
                      <input
                        name="eventDateTime"
                        type="datetime-local"
                        required
                        value={premiumDetails.eventDateTime}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, eventDateTime: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Invitation Copy
                    <input
                      name="invitationCopy"
                      value={premiumDetails.invitationCopy}
                      onChange={(e) =>
                        setPremiumDetails((current) => ({ ...current, invitationCopy: e.target.value }))
                      }
                    />
                  </label>
                  <div className="checkout-event-grid">
                    <label>
                      Venue Name
                      <input
                        name="venueName"
                        required
                        value={premiumDetails.venueName}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, venueName: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Address
                      <input
                        name="address"
                        value={premiumDetails.address}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({ ...current, address: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Dress Code
                    <input
                      name="dressCode"
                      value={premiumDetails.dressCode}
                      onChange={(e) =>
                        setPremiumDetails((current) => ({ ...current, dressCode: e.target.value }))
                      }
                    />
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                      gap: "0.75rem",
                      margin: "0.75rem 0 1rem",
                    }}
                  >
                    <label>
                      Countdown Section Color
                      <input
                        name="countdownColor"
                        type="color"
                        style={{ width: "100%", height: 42, padding: 3, borderRadius: 8 }}
                        value={premiumDetails.countdownColor}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({
                            ...current,
                            countdownColor: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      Button Color
                      <input
                        name="buttonColor"
                        type="color"
                        style={{ width: "100%", height: 42, padding: 3, borderRadius: 8 }}
                        value={premiumDetails.buttonColor}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({
                            ...current,
                            buttonColor: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      Gold Accent Color
                      <input
                        name="goldAccentColor"
                        type="color"
                        style={{ width: "100%", height: 42, padding: 3, borderRadius: 8 }}
                        value={premiumDetails.goldAccentColor}
                        onChange={(e) =>
                          setPremiumDetails((current) => ({
                            ...current,
                            goldAccentColor: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                  <div style={{ margin: "1rem 0" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.6rem",
                      }}
                    >
                      <strong>Event Timeline</strong>
                      <button
                        type="button"
                        onClick={addTimelineRow}
                        className="outline-button"
                        style={{ padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
                      >
                        <Plus size={14} /> Add Event
                      </button>
                    </div>
                    <div style={{ display: "grid", gap: "0.55rem" }}>
                      {premiumTimeline.map((row, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "110px 1fr 1.3fr auto",
                            gap: "0.5rem",
                            alignItems: "center",
                          }}
                        >
                          <input
                            placeholder="5:30 PM"
                            value={row.time}
                            onChange={(e) => updateTimelineRow(idx, "time", e.target.value)}
                          />
                          <input
                            placeholder="Event title"
                            value={row.title}
                            onChange={(e) => updateTimelineRow(idx, "title", e.target.value)}
                          />
                          <input
                            placeholder="Description"
                            value={row.subtitle}
                            onChange={(e) => updateTimelineRow(idx, "subtitle", e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => removeTimelineRow(idx)}
                            aria-label="Remove event"
                            style={{
                              border: "none",
                              background: "transparent",
                              cursor: "pointer",
                              color: "#a33",
                              padding: "0.3rem",
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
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
                </>
              )}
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
              <label className="flex items-start gap-2.5 text-xs text-[var(--muted-foreground)] cursor-pointer my-3">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
                />
                <span>
                  I agree to the{" "}
                  <Link to="/terms" className="text-[var(--primary)] underline">
                    Terms &amp; Conditions
                  </Link>
                  ,{" "}
                  <Link to="/privacy" className="text-[var(--primary)] underline">
                    Privacy Policy
                  </Link>
                  , and{" "}
                  <Link to="/refund-policy" className="text-[var(--primary)] underline">
                    Refund Policy
                  </Link>
                  .
                </span>
              </label>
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
