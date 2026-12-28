import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { PremiumInvite } from "@/components/PremiumInvite";
import { getInviteBySlug } from "@/data/premium-invites";

export const Route = createFileRoute("/invite/$slug")({
  head: () => ({
    meta: [{ title: "You're Invited | Milaava" }],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&display=swap",
      },
    ],
  }),
  component: InviteSlugPage,
});

function InviteSlugPage() {
  const { slug } = Route.useParams();
  const [copied, setCopied] = useState(false);
  const found = getInviteBySlug(slug);
  const isOwner =
    typeof window !== "undefined" &&
    (new URLSearchParams(window.location.search).get("owner") === "1" ||
      new URLSearchParams(window.location.search).get("share") === "1");

  if (!found) {
    return (
      <main style={{ maxWidth: 480, margin: "4rem auto", textAlign: "center", padding: "1.5rem" }}>
        <h1>Invitation not found</h1>
        <p>This personalized invite link may have been removed or mistyped.</p>
        <Link
          to="/"
          className="primary-button"
          style={{ marginTop: "1rem", display: "inline-block" }}
        >
          Back to Milaava
        </Link>
      </main>
    );
  }

  const { theme, data } = found;
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/invite/${slug}` : "";
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `You're invited to the wedding of ${data.couple.join(" & ")}! Open your interactive invitation here: ${shareUrl}`,
  )}`;

  function copyLink() {
    if (!shareUrl || !navigator.clipboard) return;
    void navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const themeVars = {
    "--pi-page-bg": theme.palette.pageBg,
    "--pi-countdown-bg": theme.palette.countdownBg,
    "--pi-mist-bg": theme.palette.mistBg,
    "--pi-primary-text": theme.palette.primaryText,
    "--pi-accent-gold": theme.palette.accentGold,
    "--pi-btn-bg": theme.palette.buttonBg,
    "--pi-envelope-bg": theme.palette.envelopeBg,
  } as React.CSSProperties;

  return (
    <div style={themeVars} className={`pi-theme-${theme.id}`}>
      <PremiumInvite data={data} />
      {isOwner && (
        <div
          style={{
            position: "fixed",
            left: "1rem",
            bottom: "1rem",
            zIndex: 30,
            display: "flex",
            gap: "0.5rem",
          }}
        >
          <button
            type="button"
            onClick={copyLink}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.6rem 0.95rem",
              border: 0,
              borderRadius: "999px",
              background: theme.palette.buttonBg,
              color: "#fff",
              fontSize: "0.78rem",
              cursor: "pointer",
              boxShadow: "0 6px 16px rgba(0,0,0,0.22)",
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied!" : "Copy Link"}
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.6rem 0.95rem",
              borderRadius: "999px",
              background: "#25D366",
              color: "#fff",
              fontSize: "0.78rem",
              textDecoration: "none",
              boxShadow: "0 6px 16px rgba(0,0,0,0.22)",
            }}
          >
            <Share2 size={14} /> WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
