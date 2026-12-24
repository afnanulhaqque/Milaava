import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Baby,
  CakeSlice,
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
import { StoreLayout } from "@/components/Storefront";
import { eventCategories } from "@/data/event-categories";
import { products } from "@/data/products";
import inviteCover from "@/assets/riwaayat-cover.png.asset.json";
import { SampleCard } from "@/components/SampleCard";
import { readList, writeList } from "@/data/store";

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
      { title: "Milaava | Invitation Cards" },
      {
        name: "description",
        content: "Beautiful invitation cards for weddings and every special occasion.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();

  function orderSageGardenDirect() {
    const productId = "sage-garden-premium";
    const list = readList("mim-cart");
    if (!list.includes(productId)) writeList("mim-cart", [...list, productId]);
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
    previous[productId] = {
      format: "Digital",
      packageName: "Premium",
      language: "English",
      customizations: ["Names & details", "Colours", "Venue map"],
    };
    localStorage.setItem(selectionKey, JSON.stringify(previous));
    void navigate({ to: "/checkout" });
  }

  return (
    <StoreLayout>
      <section className="hero page-width">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span /> BRING EVERYONE TOGETHER
          </p>
          <h1>
            Make Every <em>Occasion</em> Special
          </h1>
          <p>
            Beautiful, personalised invitation cards that turn your most meaningful moments into
            lasting memories.
          </p>
          <div className="hero-actions">
            <Link to="/events/new" className="primary-button">
              Create an event <ArrowRight />
            </Link>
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
            <img src="/images/showcase-blush-minimalist.jpg" alt="" />
          </div>
          <div className="hero-card hero-card-main">
            <img src="/images/hero-invite-main.jpg" alt="Elegant wedding invitation card" />
            <div className="hero-card-copy">
              <span>YOU'RE INVITED</span>
              <strong>Ayesha & Hamza</strong>
              <small>22 · 10 · 2027</small>
            </div>
          </div>
          <span className="hero-flower">✿</span>
        </div>
      </section>

      <section className="page-width" style={{ paddingBlock: "4.5rem" }}>
        <div
          style={{
            maxWidth: "46rem",
            marginInline: "auto",
            textAlign: "center",
            paddingBlock: "2.75rem",
            borderTop: "1px solid var(--border)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <blockquote
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.45rem, 2.8vw, 2.2rem)",
              fontStyle: "italic",
              fontWeight: 400,
              lineHeight: 1.45,
              color: "var(--foreground)",
              letterSpacing: "-0.01em",
            }}
          >
            &ldquo;The first memory of your wedding isn&apos;t made on the wedding day.
            It&apos;s made when someone opens your invitation.&rdquo;
          </blockquote>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.9rem",
              marginBlock: "1.4rem",
              color: "var(--primary)",
              opacity: 0.65,
            }}
            aria-hidden="true"
          >
            <span style={{ width: "3rem", height: "1px", background: "currentColor" }} />
            <span style={{ fontSize: "0.7rem" }}>✦</span>
            <span style={{ width: "3rem", height: "1px", background: "currentColor" }} />
          </div>
          <p
            dir="rtl"
            lang="ur"
            style={{
              margin: 0,
              fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif",
              fontSize: "clamp(1.05rem, 1.8vw, 1.35rem)",
              lineHeight: 2.15,
              color: "var(--muted-foreground)",
            }}
          >
            آپ کی شادی کی پہلی یاد، شادی کے دن نہیں بلکہ دعوت نامہ کھلتے ہی بن جاتی ہے۔
          </p>
        </div>
      </section>

      <section className="sage-spotlight page-width">
        <div className="sage-spotlight-visual">
          <Link to="/demo/premium" className="sage-phone-card sage-phone-back" aria-label="Preview Sage Garden envelope cover">
            <img src="/images/sage-garden/envelope.jpg" alt="Sage Garden botanical wax-seal envelope" />
            <span className="sage-phone-seal">S&amp;H</span>
          </Link>
          <Link to="/demo/premium" className="sage-phone-card sage-phone-front" aria-label="Open live Sage Garden invitation demo">
            <img src="/images/sage-garden/hero.jpg" alt="Sage Garden interactive wedding invitation preview" />
            <div className="sage-phone-overlay">
              <span>The Wedding Of</span>
              <strong>Saad <em>&amp;</em> Hira</strong>
              <small>January 23, 2027</small>
            </div>
            <span className="sage-live-pill">Interactive Demo</span>
          </Link>
        </div>
        <div className="sage-spotlight-copy">
          <p className="sage-kicker">NEW · SIGNATURE DIGITAL INVITE</p>
          <h2>
            Sage Garden <em>Collection</em>
          </h2>
          <p className="sage-lead">
            A luxury interactive wedding website card designed for modern Pakistani celebrations —
            complete with a wax-seal envelope reveal, live countdown, Google Maps venue card, and
            scratch-to-reveal date.
          </p>
          <ul className="sage-features">
            <li><CheckCircle2 /> Wax-seal envelope opening animation</li>
            <li><CheckCircle2 /> Scratch-to-reveal heart &amp; calendar save</li>
            <li><CheckCircle2 /> Bilingual Bismillah card, timeline &amp; music</li>
          </ul>
          <div className="sage-price-row">
            <strong>PKR 6,999</strong>
            <span>One-time · Shareable link for unlimited guests</span>
          </div>
          <div className="sage-actions">
            <button type="button" onClick={orderSageGardenDirect} className="primary-button sage-btn">
              Order Now <ArrowRight />
            </button>
            <Link to="/demo/premium" className="text-button">
              Preview Live Card
            </Link>
          </div>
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
          {eventCategories.map((category, index) => {
            const Icon = categoryIcons[category.icon] ?? Sparkles;

            return (
              <Link
                key={category.name}
                to="/shop"
                search={{ category: category.name }}
                className={`category-card category-${category.name.toLowerCase().replaceAll(" ", "-")}`}
              >
                <span className="category-number">{String(index + 1).padStart(2, "0")}</span>
                <Icon className="category-card-icon" />
                <div>
                  <h3>{category.name}</h3>
                  <p>
                    {category.events.length} events <ArrowRight />
                  </p>
                </div>
              </Link>
            );
          })}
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

      <section className="custom-banner">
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
        <SampleCard product={product} />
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
