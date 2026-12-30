import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Heart, ShoppingBag, Star, Truck } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { packageOfferings } from "@/data/packages";
import { products } from "@/data/products";
import { readList, writeList } from "@/data/store";
import { SampleCard } from "@/components/SampleCard";
import { SalePrice } from "@/components/SaleBanner";
import { createPageHead, getBreadcrumbJsonLd, getProductJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/product/$id")({
  head: ({ params }) => {
    const product = products.find((item) => item.id === params.id);
    const baseHead = createPageHead({
      title: product ? product.name : "Card Details",
      description: product
        ? `Customize the ${product.name} ${product.category.toLowerCase()} invitation card in digital or printed format on Milaava.`
        : "Customize digital and printed invitation cards on Milaava.",
      path: `/product/${params.id}`,
      type: "product",
    });
    const scripts = [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          getBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            { name: product ? product.name : "Card Details", path: `/product/${params.id}` },
          ]),
        ),
      },
    ];
    if (product) {
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify(getProductJsonLd(product)),
      });
    }
    return { ...baseHead, scripts };
  },
  component: ProductPage,
});

export function ProductPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const product = products.find((item) => item.id === id) ?? products[0];
  const [wishlist, setWishlist] = useState(() => readList("mim-wishlist"));
  const [preview, setPreview] = useState(0);
  const [language, setLanguage] = useState(product.language);
  const [format, setFormat] = useState<"Digital" | "Printed">("Digital");
  const [packageName, setPackageName] = useState("Premium");
  const [customizations, setCustomizations] = useState(["Names & details", "Colours"]);
  const languages = Array.from(new Set([product.language, "Urdu", "Roman Urdu"]));
  const customizationOptions = ["Names & details", "Colours", "Venue map"];
  const previews = [
    { label: "Front", palette: product.palette, accent: product.accent },
    { label: "Details", palette: product.accent, accent: product.palette },
    { label: "Back", palette: "#25352f", accent: product.accent },
  ];
  const selectedPackage =
    packageOfferings.find((item) => item.name === packageName) ?? packageOfferings[1];
  const totalPrice = product.price + selectedPackage.price + (format === "Printed" ? 1800 : 0);

  function add(type: "cart" | "wishlist") {
    const key = type === "cart" ? "mim-cart" : "mim-wishlist";
    const list = readList(key);
    if (!list.includes(product.id)) writeList(key, [...list, product.id]);
    if (type === "cart") {
      const selectionKey = "mim-cart-selection";
      const previous = JSON.parse(localStorage.getItem(selectionKey) ?? "{}") as Record<
        string,
        {
          format: "Digital" | "Printed";
          packageName: string;
          language: string;
          customizations: string[];
        }
      >;
      previous[product.id] = { format, packageName, language, customizations };
      localStorage.setItem(selectionKey, JSON.stringify(previous));
      void navigate({ to: "/checkout" });
    }
    if (type === "wishlist") {
      setWishlist((current) =>
        current.includes(product.id)
          ? current.filter((item) => item !== product.id)
          : [...current, product.id],
      );
    }
  }
  function toggleCustomization(option: string) {
    setCustomizations((current) =>
      current.includes(option) ? current.filter((item) => item !== option) : [...current, option],
    );
  }
  return (
    <StoreLayout>
      <section className="product-detail page-width">
        <Link to="/shop" className="back-link">
          <ArrowLeft /> Back to gallery
        </Link>
        <div className="detail-grid">
          <div className="detail-gallery">
            <div
              className="detail-preview"
              style={{
                background: `linear-gradient(145deg, ${previews[preview].palette}, ${previews[preview].accent})`,
              }}
            >
              {product.badge && <span className="detail-badge">{product.badge}</span>}
              <span className="preview-view-label">{previews[preview].label} view</span>
              <SampleCard
                product={product}
                variant="detail"
                view={preview === 0 ? "front" : preview === 1 ? "details" : "back"}
              />
            </div>
            <div className="preview-thumbnails" aria-label="Preview images">
              {previews.map((item, index) => (
                <button
                  type="button"
                  key={item.label}
                  className={preview === index ? "active" : ""}
                  onClick={() => setPreview(index)}
                  aria-label={`Show ${item.label} preview`}
                  aria-pressed={preview === index}
                >
                  <span
                    style={{
                      background: `linear-gradient(145deg, ${item.palette}, ${item.accent})`,
                    }}
                  >
                    <i />
                  </span>
                  <small>{item.label}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="detail-info">
            <p className="page-kicker">{product.category} COLLECTION</p>
            <h1>{product.name}</h1>
            <p className="design-id">Design ID: {product.id}</p>
            <div className="detail-rating" aria-label="Rated 4.9 out of 5">
              <span>★★★★★</span>
              <strong>4.9</strong>
              <a href="#reviews">24 reviews</a>
            </div>
            <SalePrice price={totalPrice} className="detail-price" />
            <p className="detail-description">{product.description}</p>
            {product.demo && (
              <p>
                <a href={product.demo}>View the live demo</a>
              </p>
            )}

            <fieldset className="detail-option">
              <legend>Available languages</legend>
              <div className="option-pills">
                {languages.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={language === item ? "active" : ""}
                    onClick={() => setLanguage(item)}
                    aria-pressed={language === item}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="detail-option">
              <legend>Customization</legend>
              <div className="option-pills">
                {customizationOptions.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={customizations.includes(item) ? "active" : ""}
                    onClick={() => toggleCustomization(item)}
                    aria-pressed={customizations.includes(item)}
                  >
                    <Check /> {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="detail-option">
              <legend>Format</legend>
              <div className="format-options">
                {(["Digital", "Printed"] as const).map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={format === item ? "active" : ""}
                    onClick={() => setFormat(item)}
                    aria-pressed={format === item}
                  >
                    <strong>{item}</strong>
                    <small>{item === "Digital" ? "Instant download" : "50 cards included"}</small>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="detail-option">
              <legend>Choose a package</legend>
              <div className="detail-packages">
                {packageOfferings.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    className={packageName === item.name ? "active" : ""}
                    onClick={() => setPackageName(item.name)}
                    aria-pressed={packageName === item.name}
                  >
                    <strong>{item.name}</strong>
                    <small>{item.features[3]}</small>
                    <b>+Rs. {item.price.toLocaleString("en-IN")}</b>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="delivery-estimate">
              <Truck />
              <div>
                <strong>Estimated delivery</strong>
                <p>
                  {format === "Digital"
                    ? "Final file within 2–3 working days"
                    : "Ready to ship in 5–7 working days"}
                </p>
              </div>
            </div>

            <div className="detail-actions">
              <button type="button" className="primary-button" onClick={() => add("cart")}>
                <ShoppingBag /> Choose This Design
              </button>
              <button
                type="button"
                className={
                  wishlist.includes(product.id)
                    ? "outline-button liquid-heart-btn active"
                    : "outline-button liquid-heart-btn"
                }
                data-active={wishlist.includes(product.id)}
                onClick={() => add("wishlist")}
              >
                <Heart /> {wishlist.includes(product.id) ? "Saved" : "Wishlist"}
              </button>
            </div>
          </div>
        </div>

        <section className="detail-reviews" id="reviews">
          <div className="detail-review-heading">
            <div>
              <p className="page-kicker">CUSTOMER REVIEWS</p>
              <h2>Loved by our clients</h2>
            </div>
            <div className="review-score">
              <strong>4.9</strong>
              <span>★★★★★</span>
              <small>Based on 24 reviews</small>
            </div>
          </div>
          <div className="review-grid">
            <blockquote>
              <div>★★★★★</div>
              <p>
                “The final card felt so personal and elegant. The team understood exactly what we
                wanted.”
              </p>
              <footer>
                <strong>Hira &amp; Adeel</strong>
                <span>Royal Mehndi Garden</span>
              </footer>
            </blockquote>
            <blockquote>
              <div>★★★★★</div>
              <p>
                “Beautiful quality, quick revisions and everything was ready perfectly for our
                family WhatsApp.”
              </p>
              <footer>
                <strong>Sana M.</strong>
                <span>Noor Nikkah</span>
              </footer>
            </blockquote>
          </div>
        </section>
      </section>
    </StoreLayout>
  );
}
