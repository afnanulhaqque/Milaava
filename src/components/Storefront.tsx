import { Link } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" className="social-icon-fill" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 8h3V4h-3c-3 0-5 2-5 5v3H6v4h3v5h4v-5h3l1-4h-4V9c0-.7.3-1 1-1Z" />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a9 9 0 0 0-3.3 17.4c-.1-1.5 0-3.1.4-4.6l1.1-4.5s-.3-.7-.3-1.7c0-1.6 1-2.8 2.1-2.8 1 0 1.5.8 1.5 1.7 0 1-.6 2.5-.9 3.9-.8 2.3.7 4.1 2.9 4.1 3.5 0 5.8-4.5 5.8-8.8C21.3 4.1 18.6 2 13.8 2A8 8 0 0 0 6 9.8c0 1.5.5 2.8 1.5 3.7" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand-lockup${light ? " brand-light" : ""}`}
      aria-label="Milaava home"
    >
      <span className="brand-mark">
        <Sparkles />
      </span>
      <span className="brand-name">
        Milaava
        {light && <span className="brand-tagline">Bring Everyone Together</span>}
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
            Beautiful digital invitations that bring everyone together.
          </p>
          <div className="footer-social" aria-label="Social media">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <FacebookIcon />
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest">
              <PinterestIcon />
            </a>
          </div>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/shop">Shop</Link>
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
          <a href="mailto:hello@milaava.pk">Email us</a>
          <p>Mon–Sat, 10am–6pm</p>
        </div>
      </div>
      <div className="footer-bottom page-width">
        <span>© 2026 Milaava</span>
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
