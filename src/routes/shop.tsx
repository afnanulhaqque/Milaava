import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Search, SlidersHorizontal } from "lucide-react";
import { ExpandableSearch } from "../components/ExpandableSearch";
import { useMemo, useState } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";
import { products } from "@/data/products";
import { readList, writeList } from "@/data/store";
import { SampleCard } from "@/components/SampleCard";
import { SalePrice } from "@/components/SaleBanner";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search.category === "string" ? search.category : "All",
  }),
  head: () =>
    createPageHead({
      title: "Card Gallery | Milaava",
      description:
        "Browse our curated gallery of digital and printed invitation cards. Filter by event type, style, color, language, and format.",
      path: "/shop",
    }),
  component: ShopPage,
});

export function ShopPage({ initialCategory = "All" }: { initialCategory?: string }) {
  const { category } = Route.useSearch();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 250);
  const [active, setActive] = useState(category === "All" ? initialCategory : category);
  const [expandedCategory, setExpandedCategory] = useState(
    () =>
      eventCategories.find(
        (item) =>
          item.name === (category === "All" ? initialCategory : category) ||
          item.events.includes(category === "All" ? initialCategory : category),
      )?.name ?? null,
  );
  const expandedCategoryData = eventCategories.find((item) => item.name === expandedCategory);
  const [wishlist, setWishlist] = useState<string[]>(() => readList("mim-wishlist"));
  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (active === "All" ||
            p.category === active ||
            eventCategories.some(
              (category) =>
                category.name === active &&
                (p.category === category.name || category.events.includes(p.category)),
            )) &&
          `${p.name} ${p.category} ${p.id}`
            .toLowerCase()
            .includes(debouncedQuery.trim().toLowerCase()),
      ),
    [active, debouncedQuery],
  );

  function toggleWishlist(id: string) {
    const next = wishlist.includes(id) ? wishlist.filter((item) => item !== id) : [...wishlist, id];
    setWishlist(next);
    writeList("mim-wishlist", next);
  }

  function clearFilters() {
    setActive("All");
    setQuery("");
  }

  return (
    <StoreLayout>
      <section className="page-hero page-width">
        <p>THE CARD GALLERY</p>
        <h1>Find your perfect design</h1>
        <span>{filtered.length} designs</span>
      </section>
      <section className="shop-section page-width">
        <div className="shop-toolbar">
          <div className="shop-toolbar-heading">
            <span className="filter-label">Event type</span>
            <ExpandableSearch
              value={query}
              onChange={setQuery}
              placeholder="Search designs"
              ariaLabel="Search designs"
            />
          </div>
          <div className="shop-event-filter">
            <div className="filter-tabs" role="group" aria-label="Filter by event type">
              <button
                type="button"
                className={active === "All" ? "active" : ""}
                aria-pressed={active === "All"}
                onClick={() => {
                  setActive("All");
                  setExpandedCategory(null);
                }}
              >
                All occasions
              </button>
              {eventCategories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  className={active === category.name ? "active" : ""}
                  aria-pressed={active === category.name}
                  aria-expanded={expandedCategory === category.name}
                  onClick={() => {
                    setActive(category.name);
                    setExpandedCategory((current) =>
                      current === category.name ? null : category.name,
                    );
                  }}
                >
                  {category.name}
                </button>
              ))}
            </div>
            {expandedCategoryData && (
              <div className="filter-subcategory-panel">
                <span>{expandedCategoryData.name} occasions</span>
                <div className="filter-category-options">
                  {expandedCategoryData.events.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={active === item ? "active" : ""}
                      aria-pressed={active === item}
                      onClick={() => setActive(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        {filtered.length ? (
          <div className="product-grid shop-grid">
            {filtered.map((product) => (
              <article className="product-card" key={product.id}>
                <Link
                  to="/product/$id"
                  params={{ id: product.id }}
                  className="product-image"
                  style={{
                    background: `linear-gradient(145deg, ${product.palette}, ${product.accent})`,
                  }}
                  aria-label={`View ${product.name} card`}
                >
                  {product.badge && <span className="product-badge">{product.badge}</span>}
                  <SampleCard product={product} />
                </Link>
                <div className="product-meta">
                  <div>
                    <Link to="/product/$id" params={{ id: product.id }}>
                      <h3>{product.name}</h3>
                    </Link>
                    <p>{product.category} Collection</p>
                    <p className="design-id">Design ID: {product.id}</p>
                  </div>
                  <SalePrice price={product.price} prefix="Starting at " />
                </div>
                <div className="shop-card-actions">
                  <Link to="/product/$id" params={{ id: product.id }} className="view-details">
                    View Details
                  </Link>
                  <button
                    type="button"
                    className={
                      wishlist.includes(product.id)
                        ? "wishlist-button shop-wishlist-button liquid-heart-btn active"
                        : "wishlist-button shop-wishlist-button liquid-heart-btn"
                    }
                    data-active={wishlist.includes(product.id)}
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={
                      wishlist.includes(product.id) ? "Remove from Wishlist" : "Add to Wishlist"
                    }
                    aria-pressed={wishlist.includes(product.id)}
                  >
                    <Heart />
                    {wishlist.includes(product.id) ? "Saved" : "Add to Wishlist"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <SlidersHorizontal />
            <h2>No matching cards</h2>
            <p>Try adjusting your filters or search.</p>
            <button type="button" className="outline-button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>
    </StoreLayout>
  );
}
