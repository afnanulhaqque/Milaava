import { Link } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand-lockup${light ? " brand-light" : ""}`}
      aria-label="Moments In Motion home"
    >
      <span className="brand-mark">
        <Sparkles />
      </span>
      <span className="brand-name">
        Moments<span>In Motion</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="store-header">
      <div className="store-header-inner">
        <Brand />
        <nav className={open ? "store-nav is-open" : "store-nav"} aria-label="Main navigation">
          <Link to="/shop">Shop</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/packages">Packages</Link>
          <Link to="/customize">Customize</Link>
          <Link to="/account">My Account</Link>
        </nav>
        <div className="header-tools">
          <Link to="/shop" className="icon-link" aria-label="Search">
            <Search />
          </Link>
          <Link to="/wishlist" className="icon-link" aria-label="Wishlist">
            <Heart />
          </Link>
          <Link to="/cart" className="icon-link" aria-label="Shopping cart">
            <ShoppingBag />
          </Link>
          <button
            type="button"
            className="menu-button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="store-footer">
      <div className="footer-grid page-width">
        <div>
          <Brand light />
          <p className="footer-about">
            Beautiful digital invitation cards made for life's most meaningful moments.
          </p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/shop">Shop</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/packages">Packages</Link>
          <Link to="/customize">Customization</Link>
          <Link to="/track-order">Track Order</Link>
        </div>
        <div>
          <h3>About</h3>
          <Link to="/about">Our Story</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
        </div>
        <div id="contact">
          <h3>Contact</h3>
          <a href="https://wa.me/923001234567" target="_blank" rel="noreferrer">
            WhatsApp Support
          </a>
          <a href="mailto:hello@momentsinmotion.pk">Email us</a>
          <p>Mon–Sat, 10am–6pm</p>
        </div>
      </div>
      <div className="footer-bottom page-width">
        <span>© 2026 Moments In Motion</span>
        <span>Instagram · Facebook · Pinterest</span>
      </div>
    </footer>
  );
}

export function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
