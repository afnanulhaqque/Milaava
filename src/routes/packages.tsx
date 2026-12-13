import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { eventPackages } from "@/data/event-packages";

export const Route = createFileRoute("/packages")({
  head: () => ({ meta: [{ title: "Packages | Milaava" }] }),
  component: PackagesPage,
});

function PackagesPage() {
  return (
    <StoreLayout>
      <section className="packages-section package-page">
        <div className="page-width">
          <div className="section-title centered">
            <div>
              <p>ONE-TIME EVENT PRICING</p>
              <h1>Choose your celebration package</h1>
              <p>Pay once for the event. Your package stays active for the full listed period.</p>
            </div>
          </div>
          <div className="package-grid">
            {eventPackages.map((item) => (
              <article
                className={`package-card${item.featured ? " featured" : ""}`}
                key={item.name}
              >
                {item.featured && <span className="package-ribbon">Recommended</span>}
                <div className="package-heading">
                  <p>{item.description}</p>
                  <h2>{item.name}</h2>
                  <div className="package-price">
                    <span>PKR</span>
                    <strong>{item.price.toLocaleString("en-IN")}</strong>
                  </div>
                </div>
                <ul>
                  {item.features.map((feature) => (
                    <li key={feature}>
                      <Check />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/events/new"
                  search={{ package: item.slug }}
                  className={item.featured ? "primary-button" : "outline-button"}
                >
                  Create with {item.name}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
