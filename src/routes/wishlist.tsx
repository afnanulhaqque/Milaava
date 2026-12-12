import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { products } from "@/data/products";
import { readList, writeList } from "@/data/store";

export const Route = createFileRoute("/wishlist")({ component: WishlistPage });

function WishlistPage() {
  const [ids, setIds] = useState(() => readList("mim-wishlist"));
  const items = products.filter((p) => ids.includes(p.id));
  function remove(id: string) {
    const next = ids.filter((item) => item !== id);
    setIds(next);
    writeList("mim-wishlist", next);
  }
  return (
    <StoreLayout>
      <section className="page-width simple-page">
        <p className="page-kicker">SAVED DESIGNS</p>
        <h1>Your Wishlist</h1>
        {items.length ? (
          <div className="product-grid">
            {items.map((item) => (
              <article className="product-card" key={item.id}>
                <Link
                  to="/product/$id"
                  params={{ id: item.id }}
                  className="product-image"
                  style={{ background: `linear-gradient(145deg, ${item.palette}, ${item.accent})` }}
                >
                  <div className="card-preview">
                    <span>WITH LOVE</span>
                    <strong>{item.category}</strong>
                    <i />
                  </div>
                </Link>
                <div className="product-meta">
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                  </div>
                  <strong>PKR {item.price.toLocaleString()}</strong>
                </div>
                <button
                  type="button"
                  className="wishlist-button active"
                  onClick={() => remove(item.id)}
                  aria-label="Remove"
                >
                  <Heart />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Heart />
            <h2>No saved designs yet</h2>
            <Link to="/shop" className="primary-button">
              Browse cards
            </Link>
          </div>
        )}
      </section>
    </StoreLayout>
  );
}
