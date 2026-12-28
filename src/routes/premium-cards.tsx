import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { SalePrice } from "@/components/SaleBanner";
import { getPremiumThemes, type PremiumTheme } from "@/data/premium-invites";
import { readList, writeList } from "@/data/store";

export const Route = createFileRoute("/premium-cards")({
  head: () => ({
    meta: [
      { title: "Premium Interactive Cards | Milaava" },
      {
        name: "description",
        content:
          "Explore 5 luxury animated digital wedding invitation cards with wax-seal reveals, countdowns, and shareable links.",
      },
    ],
  }),
  component: PremiumCardsPage,
});

function PremiumCardsPage() {
  const navigate = useNavigate();
  const themes = getPremiumThemes();

  function orderDirect(theme: PremiumTheme) {
    const list = readList("mim-cart");
    if (!list.includes(theme.productId)) writeList("mim-cart", [...list, theme.productId]);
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
    previous[theme.productId] = {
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
      <section className="page-width" style={{ padding: "3.5rem 1.25rem 5rem" }}>
        <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 3rem" }}>
          <p
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#526b54",
              marginBottom: "0.75rem",
            }}
          >
            <Sparkles size={14} /> Signature Interactive Collection
          </p>
          <h1
            style={{
              fontSize: "clamp(2.1rem, 4vw, 3.1rem)",
              margin: "0 0 0.85rem",
              color: "#213627",
            }}
          >
            Premium Digital Invitation Cards
          </h1>
          <p style={{ color: "#516154", fontSize: "1.02rem", lineHeight: 1.65, margin: 0 }}>
            Animated wax-seal envelope reveals, live countdowns, Google Maps venue cards,
            scratch-to-reveal dates, and a personalized shareable link for every order.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "1.75rem",
          }}
        >
          {themes.map((theme) => (
            <article
              key={theme.id}
              style={{
                background: "#fff",
                borderRadius: 20,
                overflow: "hidden",
                border: "1px solid #e2e7df",
                boxShadow: "0 14px 36px rgba(30, 48, 34, 0.07)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Link
                to="/invite/$slug"
                params={{ slug: theme.id }}
                style={{
                  position: "relative",
                  height: 310,
                  display: "grid",
                  placeItems: "center",
                  textDecoration: "none",
                  background: theme.defaultData.images?.hero
                    ? `url(${theme.defaultData.images.hero}) center / cover`
                    : `linear-gradient(155deg, ${theme.palette.countdownBg} 0%, ${theme.palette.envelopeBg} 100%)`,
                  color: theme.defaultData.images?.hero ? theme.palette.primaryText : "#fffdf7",
                  padding: "1.5rem",
                  textAlign: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    background: "rgba(255,255,255,0.92)",
                    color: theme.palette.primaryText,
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    padding: "0.3rem 0.65rem",
                    borderRadius: 999,
                  }}
                >
                  {theme.badge}
                </span>
                <div
                  style={{
                    background: theme.defaultData.images?.hero
                      ? "rgba(255, 252, 246, 0.78)"
                      : "rgba(255, 255, 255, 0.08)",
                    backdropFilter: "blur(4px)",
                    border: `1px solid ${theme.palette.accentGold}66`,
                    borderRadius: 14,
                    padding: "1.25rem 1.5rem",
                    minWidth: 200,
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.72rem",
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      opacity: 0.85,
                    }}
                  >
                    {theme.category}
                  </div>
                  <div
                    style={{
                      fontFamily: "Georgia, serif",
                      fontSize: "1.6rem",
                      margin: "0.35rem 0 0.2rem",
                    }}
                  >
                    {theme.defaultData.couple[0]}{" "}
                    <span style={{ color: theme.palette.accentGold }}>&amp;</span>{" "}
                    {theme.defaultData.couple[1]}
                  </div>
                  <div style={{ fontSize: "0.78rem", opacity: 0.85 }}>
                    {theme.defaultData.venue}
                  </div>
                </div>
              </Link>

              <div
                style={{
                  padding: "1.35rem 1.4rem 1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    gap: "0.5rem",
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: "1.28rem", color: "#213627" }}>{theme.name}</h2>
                  <div
                    style={{
                      color: theme.palette.buttonBg,
                      fontSize: "1.05rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <SalePrice price={theme.price} />
                  </div>
                </div>
                <p
                  style={{
                    margin: "0.55rem 0 1.25rem",
                    color: "#58685b",
                    fontSize: "0.92rem",
                    lineHeight: 1.55,
                    flex: 1,
                  }}
                >
                  {theme.tagline}
                </p>
                <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => orderDirect(theme)}
                    className="primary-button"
                    style={{
                      background: theme.palette.buttonBg,
                      color: "#fff",
                      flex: 1,
                      justifyContent: "center",
                      minWidth: 130,
                    }}
                  >
                    Order Now <ArrowRight size={15} />
                  </button>
                  <Link
                    to="/invite/$slug"
                    params={{ slug: theme.id }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.7rem 1rem",
                      borderRadius: 999,
                      border: `1.5px solid ${theme.palette.buttonBg}44`,
                      color: theme.palette.buttonBg,
                      textDecoration: "none",
                      fontSize: "0.88rem",
                      fontWeight: 500,
                    }}
                  >
                    Preview <ExternalLink size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </StoreLayout>
  );
}
