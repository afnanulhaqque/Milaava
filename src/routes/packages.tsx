import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { packageOfferings } from "@/data/packages";

export const Route = createFileRoute("/packages")({
  head: () => ({ meta: [{ title: "Packages | Moments In Motion" }] }),
  component: PackagesPage,
});

function PackagesPage() {
  return (
    <StoreLayout>
      <section className="packages-section package-page">
        <div className="page-width">
          <div className="section-title centered">
            <div>
              <p>SIMPLE, FLEXIBLE PRICING</p>
              <h1>Choose your package</h1>
            </div>
          </div>
          <div className="package-grid">
            {packageOfferings.map((item) => (
              <article
                className={`package-card${item.featured ? " featured" : ""}`}
                key={item.name}
              >
                {item.featured && <span className="package-ribbon">Most popular</span>}
                <div className="package-heading">
                  <p>{item.description}</p>
                  <h2>{item.name}</h2>
                  <div className="package-price">
                    <span>Rs.</span>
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
                  to="/customize"
                  className={item.featured ? "primary-button" : "outline-button"}
                >
                  Choose {item.name}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
