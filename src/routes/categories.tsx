import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";

const categoryRoutes = {
  Wedding: "/shop/wedding",
  Religious: "/shop/religious",
  Birthday: "/shop/birthday",
  Family: "/shop/family-events",
  Anniversary: "/shop/other-occasions",
  Baby: "/shop/other-occasions",
  Graduation: "/shop/other-occasions",
  "House Events": "/shop/other-occasions",
  Parties: "/shop/other-occasions",
  Other: "/shop/other-occasions",
} as const;

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "Occasion Categories | Moments In Motion" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <StoreLayout>
      <section className="page-width category-page">
        <p className="page-kicker">FOR EVERY OCCASION</p>
        <h1>Browse invitation categories</h1>
        <p className="category-page-intro">
          Find a design for the celebration, milestone or gathering you are planning.
        </p>
        <div className="occasion-grid">
          {eventCategories.map((category) => (
            <Link key={category.name} to={categoryRoutes[category.name]} className="occasion-card">
              <span className="occasion-icon">
                <Sparkles />
              </span>
              <div>
                <h2>{category.name}</h2>
                <p>{category.events.length} invitation occasions</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreLayout>
  );
}
