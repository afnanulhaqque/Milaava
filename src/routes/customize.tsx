import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";

export const Route = createFileRoute("/customize")({
  head: () => ({ meta: [{ title: "Customize Your Card | Moments In Motion" }] }),
  component: CustomizePage,
});

function CustomizePage() {
  const [names, setNames] = useState("Ayesha & Hamza");
  const [date, setDate] = useState("22 October 2027");
  const [venue, setVenue] = useState("The Garden Courtyard");
  const [sent, setSent] = useState(false);
  return (
    <StoreLayout>
      <section className="customize-page page-width">
        <div className="customize-form">
          <p className="page-kicker">PERSONALISED DESIGN SERVICE</p>
          <h1>Customize your card</h1>
          <p>
            Send your event details to our design team. We will prepare a polished digital card for
            your approval.
          </p>
          {sent ? (
            <div className="success-state">
              <Check />
              <h2>Request received</h2>
              <p>We will contact you on WhatsApp with the next steps.</p>
              <Link to="/shop" className="primary-button">
                Browse more designs
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <label>
                Names or title
                <input value={names} onChange={(e) => setNames(e.target.value)} required />
              </label>
              <div className="form-two">
                <label>
                  Event type
                  <select>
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
                  Date
                  <input value={date} onChange={(e) => setDate(e.target.value)} />
                </label>
              </div>
              <label>
                Venue
                <input value={venue} onChange={(e) => setVenue(e.target.value)} />
              </label>
              <label>
                WhatsApp number
                <input type="tel" placeholder="+92 300 0000000" required />
              </label>
              <label>
                Special notes
                <textarea placeholder="Colours, wording, dress code, or any details..." />
              </label>
              <button className="primary-button" type="submit">
                Request My Design <ArrowRight />
              </button>
            </form>
          )}
        </div>
        <div className="customize-preview">
          <div className="preview-phone">
            <div className="phone-screen">
              <span>YOU'RE INVITED</span>
              <strong>{names || "Your Names"}</strong>
              <i />
              <p>{date}</p>
              <small>{venue}</small>
            </div>
          </div>
          <p>
            <span /> Live preview
          </p>
        </div>
      </section>
    </StoreLayout>
  );
}
