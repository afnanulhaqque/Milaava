import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Baby,
  CakeSlice,
  Check,
  CheckCircle2,
  CreditCard,
  Flag,
  Flower2,
  GraduationCap,
  Heart,
  Home,
  LayoutGrid,
  Landmark,
  Moon,
  Music,
  Palette,
  PackageCheck,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";
import { packageOfferings } from "@/data/packages";
import { products } from "@/data/products";
import inviteCover from "@/assets/riwaayat-cover.png.asset.json";

const categoryIcons: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  moon: Moon,
  cake: CakeSlice,
  baby: Baby,
  users: Users,
  graduation: GraduationCap,
  heart: Heart,
  home: Home,
  landmark: Landmark,
  trophy: Trophy,
  flower: Flower2,
  sun: Sun,
  music: Music,
  flag: Flag,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Moments In Motion | Invitation Cards" },
      {
        name: "description",
        content: "Beautiful invitation cards for weddings and every special occasion.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const [activeCategoryName, setActiveCategoryName] = useState(eventCategories[0]?.name ?? "");
  const [selectedEvent, setSelectedEvent] = useState("");
  const activeCategory =
    eventCategories.find((category) => category.name === activeCategoryName) ?? eventCategories[0];
  const eventTotal = eventCategories.reduce((total, category) => total + category.events.length, 0);
  const categories = [
    ["Wedding", "01"],
    ["Nikkah", "02"],
    ["Mehndi", "03"],
    ["Birthday", "04"],
    ["Engagement", "05"],
  ];
  const extras = [
    ["Additional revision", "200"],
    ["Animated invitation", "500"],
    ["Urdu typography", "300"],
    ["Custom illustration", "500"],
    ["Urgent delivery", "500"],
    ["Printed card order", "Custom quotation"],
  ];
  return (
    <StoreLayout>
      <section className="hero page-width">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span /> HANDCRAFTED DIGITAL INVITATIONS
          </p>
          <h1>
            Make Every <em>Occasion</em> Special
          </h1>
          <p>
            Beautiful, personalised invitation cards that turn your most meaningful moments into
            lasting memories.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="primary-button">
              Explore Card Gallery <ArrowRight />
            </Link>
            <Link to="/customize" className="text-button">
              Customise yours
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-card hero-card-back">
            <img src={inviteCover.url} alt="" />
          </div>
          <div className="hero-card hero-card-main">
            <img src={inviteCover.url} alt="Elegant wedding invitation card" />
            <div className="hero-card-copy">
              <span>YOU'RE INVITED</span>
              <strong>Ayesha & Hamza</strong>
              <small>22 · 10 · 2027</small>
            </div>
          </div>
          <span className="hero-flower">✿</span>
        </div>
      </section>

      <section className="category-section page-width">
        <div className="section-title">
          <div>
            <p>FIND YOUR STYLE</p>
            <h2>Shop by Category</h2>
          </div>
          <Link to="/shop">
            View all cards <ArrowRight />
          </Link>
        </div>
        <div className="category-cards">
          {categories.map(([name, number]) => (
            <Link
              key={name}
              to="/shop"
              search={{ category: name }}
              className={`category-card category-${name.toLowerCase()}`}
            >
              <span className="category-number">{number}</span>
              <div>
                <h3>{name}</h3>
                <p>
                  Explore designs <ArrowRight />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="events-section">
        <div className="page-width">
          <div className="section-title events-heading">
            <div>
              <p>EVERY SPECIAL MOMENT</p>
              <h2>Explore Events</h2>
            </div>
            <p className="events-total">
              <span>{eventTotal}</span> invitation occasions
            </p>
          </div>
          <div className="category-grid" aria-label="Event categories">
            {eventCategories.map((category) => {
              const Icon = categoryIcons[category.icon] ?? Sparkles;
              const isActive = category.name === activeCategory?.name;

              return (
                <button
                  key={category.name}
                  type="button"
                  className={`category-option${isActive ? " is-active" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveCategoryName(category.name);
                    setSelectedEvent("");
                  }}
                >
                  <Icon />
                  <span>{category.name}</span>
                  <span className="category-count">{category.events.length}</span>
                </button>
              );
            })}
          </div>
          {activeCategory && (
            <div className="event-listing">
              <div className="event-listing-heading">
                <h3>{activeCategory.name}</h3>
                <span>{activeCategory.events.length} events</span>
              </div>
              <div className="event-chip-list">
                {activeCategory.events.map((eventName) => (
                  <button
                    key={eventName}
                    type="button"
                    className={`event-chip${selectedEvent === eventName ? " event-chip-selected" : ""}`}
                    aria-pressed={selectedEvent === eventName}
                    onClick={() => setSelectedEvent(eventName)}
                  >
                    {eventName}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="products-section">
        <div className="page-width">
          <div className="section-title">
            <div>
              <p>CUSTOMER FAVOURITES</p>
              <h2>Best Sellers</h2>
            </div>
            <Link to="/shop">
              Shop all <ArrowRight />
            </Link>
          </div>
          <div className="product-grid">
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="arrivals-section page-width">
        <div className="section-title">
          <div>
            <p>JUST ADDED</p>
            <h2>New Arrivals</h2>
          </div>
          <Link to="/shop">
            See what's new <ArrowRight />
          </Link>
        </div>
        <div className="product-grid">
          {products
            .filter((product) => product.badge === "New")
            .map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          {products.slice(6, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="packages-section" id="packages">
        <div className="page-width">
          <div className="section-title centered">
            <div>
              <p>SIMPLE, FLEXIBLE PRICING</p>
              <h2>Choose Your Package</h2>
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
                  <h3>{item.name}</h3>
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
                  Choose {item.name} <ArrowRight />
                </Link>
              </article>
            ))}
          </div>

          <div className="extras-panel">
            <div className="extras-heading">
              <p>MAKE IT YOURS</p>
              <h3>Additional Paid Services</h3>
              <span>You can also add these separately</span>
            </div>
            <div className="extras-grid">
              {extras.map(([name, price]) => (
                <div className="extra-item" key={name}>
                  <span>{name}</span>
                  <strong>{price === "Custom quotation" ? price : `PKR ${price}`}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="custom-banner page-width">
        <div>
          <p>CUSTOM DESIGN SERVICE</p>
          <h2>
            Your story. Your details.
            <br />
            <em>Our design.</em>
          </h2>
        </div>
        <div>
          <p>
            Share your names, date, venue and style preferences. Our design team will prepare a
            personalised invitation for you.
          </p>
          <Link to="/customize" className="primary-button">
            Customize Your Card <ArrowRight />
          </Link>
        </div>
      </section>

      <section className="how-section page-width">
        <div className="section-title centered">
          <div>
            <p>EASY FROM START TO FINISH</p>
            <h2>Your Invitation, Step by Step</h2>
          </div>
        </div>
        <div className="steps">
          {[
            {
              number: "01",
              title: "Browse Categories",
              text: "Start with a wedding, Nikkah, birthday, or another special occasion.",
              Icon: LayoutGrid,
            },
            {
              number: "02",
              title: "Explore Designs",
              text: "Browse the gallery and preview invitation styles.",
              Icon: Search,
            },
            {
              number: "03",
              title: "Select Card Design",
              text: "Choose the invitation template you want to make your own.",
              Icon: Sparkles,
            },
            {
              number: "04",
              title: "Choose Paid Package",
              text: "Select Basic, Premium, or Luxury to suit your needs.",
              Icon: ShoppingBag,
            },
            {
              number: "05",
              title: "Customize Invitation",
              text: "Share names, dates, venue, wording, and your preferences.",
              Icon: Palette,
            },
            {
              number: "06",
              title: "Checkout & Payment",
              text: "Confirm your order after payment has been verified.",
              Icon: CreditCard,
            },
            {
              number: "07",
              title: "Design & Approval",
              text: "Our team prepares your card and shares it for your approval.",
              Icon: CheckCircle2,
            },
            {
              number: "08",
              title: "Final Card Delivered",
              text: "Receive your finished card digitally, on WhatsApp, or by courier.",
              Icon: PackageCheck,
            },
          ].map(({ number, title, text, Icon }) => (
            <div className="step" key={number}>
              <div className="step-icon">
                <Icon />
              </div>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reviews-section">
        <div className="page-width">
          <div className="section-title">
            <div>
              <p>LOVE FROM OUR CLIENTS</p>
              <h2>Customer Reviews</h2>
            </div>
          </div>
          <div className="review-grid">
            <blockquote>
              <div>★★★★★</div>
              <p>
                “The Mehndi card was elegant and completely matched our colours. The family loved
                every detail.”
              </p>
              <footer>
                <strong>Hiba & Ali</strong>
                <span>Mehndi invitation</span>
              </footer>
            </blockquote>
            <blockquote>
              <div>★★★★★</div>
              <p>
                “Clear process, beautiful preview and a very quick turnaround for our nikah. Highly
                recommended.”
              </p>
              <footer>
                <strong>Maryam S.</strong>
                <span>Nikkah invitation</span>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return (
    <article className="product-card">
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        className="product-image"
        style={{ background: `linear-gradient(145deg, ${product.palette}, ${product.accent})` }}
      >
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <div className="card-preview">
          <span>WITH LOVE</span>
          <strong>{product.category}</strong>
          <i />
        </div>
      </Link>
      <div className="product-meta">
        <div>
          <Link to="/product/$id" params={{ id: product.id }}>
            <h3>{product.name}</h3>
          </Link>
          <p>{product.category} Collection</p>
        </div>
        <strong>PKR {product.price.toLocaleString()}</strong>
      </div>
      <button
        type="button"
        className="wishlist-button"
        aria-label={`Add ${product.name} to wishlist`}
      >
        <Heart />
      </button>
    </article>
  );
}
