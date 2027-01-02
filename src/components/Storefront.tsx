import { Link } from "@tanstack/react-router";
import { Globe2, Menu, Moon, ShoppingBag, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import { LocalizedTree, useLocale } from "@/lib/localization";
import { useTheme } from "@/lib/theme";
import { SaleBanner } from "@/components/SaleBanner";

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

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export function Brand({ light = false, logoOnly = false }: { light?: boolean; logoOnly?: boolean }) {
  const { locale } = useLocale();
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`brand-lockup${light ? " brand-light" : ""}${logoOnly ? " brand-logo-only" : ""}`}
      aria-label={locale === "ur" ? "ملاوا، اوپر جائیں" : "Scroll to top"}
    >
      <img src="/logo.png" alt="" className="brand-logo" width={52} height={52} />
      {!logoOnly && (
        <span className="brand-name">
          {locale === "ur" ? "ملاوا" : "Milaava"}
          {light && (
            <span className="brand-tagline">
              {locale === "ur" ? "سب کو ایک جگہ لائیں" : "Bring Everyone Together"}
            </span>
          )}
        </span>
      )}
    </button>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { locale, toggleLocale, t } = useLocale();
  const { isDark, toggleTheme } = useTheme();
  return (
    <>
      <SaleBanner />
      <header className="store-header">
        <div className="store-header-inner">
          <Brand logoOnly />
          <nav className={open ? "store-nav is-open" : "store-nav"} aria-label="Main navigation">
            <Link to="/shop">{t.shop}</Link>
            <Link to="/premium-cards">Premium Cards</Link>
            <Link to="/events">Events</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/account">{t.account}</Link>
          </nav>
          <div className="header-tools">
            <button
              type="button"
              className="icon-link theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              aria-pressed={isDark}
            >
              {isDark ? <Sun /> : <Moon />}
            </button>
            <button
              type="button"
              className="icon-link locale-toggle"
              onClick={toggleLocale}
              aria-label={`${t.switchLanguage}: ${locale === "en" ? "English" : "Urdu"}`}
              title={locale === "en" ? "اردو" : "English"}
            >
              <Globe2 />
              <span>{locale === "en" ? "EN" : "اردو"}</span>
            </button>
            <Link to="/cart" className="icon-link" aria-label={t.cart}>
              <ShoppingBag />
            </Link>
            <button
              type="button"
              className="menu-button"
              onClick={() => setOpen(!open)}
              aria-label={locale === "ur" ? "مینو کھولیں یا بند کریں" : "Toggle menu"}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  const { t } = useLocale();
  return (
    <footer className="store-footer">
      <div className="footer-grid page-width">
        <div>
          <Brand light />
          <p className="footer-about">{t.footerAbout}</p>
          <div className="footer-social" aria-label="Social media">
            <a href="https://www.instagram.com/milaava.store/" target="_blank" rel="noreferrer" aria-label="Milaava-Instagram">
              <InstagramIcon />
            </a>
            <a href="https://www.facebook.com/milaava.store/" target="_blank" rel="noreferrer" aria-label="Milaava-Facebook">
              <FacebookIcon />
            </a>
            <a href="https://www.pinterest.com/milaavastore/" target="_blank" rel="noreferrer" aria-label="Milaava-Pinterest">
              <PinterestIcon />
            </a>
            <a href="https://www.linkedin.com/company/milaavastore/" target="_blank" rel="noreferrer" aria-label="Milaava-LinkedIn">
              <LinkedInIcon />
            </a>
          </div>
        </div>
        <div>
          <h3>{t.explore}</h3>
          <Link to="/shop">{t.shop}</Link>
          <Link to="/events">Events</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/track-order">{t.trackOrder}</Link>
        </div>
        <div>
          <h3>{t.about}</h3>
          <Link to="/about">{t.ourStory}</Link>
          <Link to="/faq">{t.faqs}</Link>
          <Link to="/contact">{t.contactUs}</Link>
          <Link to="/terms">{t.terms}</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/refund-policy">Refund Policy</Link>
        </div>
        <div id="contact">
          <h3>{t.contact}</h3>
          <a href="https://wa.me/923457837766" target="_blank" rel="noreferrer">
            {t.whatsapp}
          </a>
          <a href="tel:+923457837766">+92 345 7837766</a>
          <a href="mailto:hello@milaava.pk">{t.emailUs}</a>
          <p>{t.openingHours}</p>
        </div>
      </div>
      <div className="footer-bottom page-width">
        <span>© 2027 Milaava. All rights reserved.</span>
      </div>
    </footer>
  );
}

export function StoreLayout({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  return (
    <>
      <Header />
      <main>
        <LocalizedTree locale={locale}>{children}</LocalizedTree>
      </main>
      <Footer />
    </>
  );
}
