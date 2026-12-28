import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  createInviteSlug,
  defaultPremiumThemes,
  getPremiumThemes,
  getPublishedInvites,
  savePremiumThemeOverride,
  savePublishedInvite,
  type PremiumTheme,
  type PublishedInvite,
} from "@/data/premium-invites";
import type { InviteTimelineItem } from "@/components/PremiumInvite";

export const Route = createFileRoute("/admin/premium-invites")({
  head: () => ({ meta: [{ title: "Manage Premium Cards | Milaava Admin" }] }),
  component: AdminPremiumInvitesPage,
});

function normalizeTimeline(items: ([string, string] | InviteTimelineItem)[]): InviteTimelineItem[] {
  return items.map((item) =>
    Array.isArray(item)
      ? { time: item[0], title: item[1], subtitle: "" }
      : { time: item.time, title: item.title, subtitle: item.subtitle ?? "" },
  );
}

function AdminPremiumInvitesPage() {
  const [themes, setThemes] = useState<PremiumTheme[]>(() => getPremiumThemes());
  const [selectedId, setSelectedId] = useState<string>(themes[0]?.id ?? "sage-garden");
  const active = themes.find((t) => t.id === selectedId) ?? themes[0];

  const [name, setName] = useState(active.name);
  const [badge, setBadge] = useState(active.badge);
  const [price, setPrice] = useState(String(active.price));
  const [tagline, setTagline] = useState(active.tagline);
  const [partner1, setPartner1] = useState(active.defaultData.couple[0]);
  const [partner2, setPartner2] = useState(active.defaultData.couple[1]);
  const [parent1, setParent1] = useState(active.defaultData.parents[0]);
  const [parent2, setParent2] = useState(active.defaultData.parents[1]);
  const [occasionHeading, setOccasionHeading] = useState(
    active.defaultData.occasionHeading ?? "The Wedding Of",
  );
  const [occasionCopy, setOccasionCopy] = useState(
    active.defaultData.occasionCopy ?? "cordially invite you to join the wedding ceremony on",
  );
  const [date, setDate] = useState(active.defaultData.date.slice(0, 16));
  const [venue, setVenue] = useState(active.defaultData.venue);
  const [address, setAddress] = useState(active.defaultData.address);
  const [dressCode, setDressCode] = useState(active.defaultData.dressCode);
  const [phone, setPhone] = useState(active.defaultData.phone);
  const [countdownBg, setCountdownBg] = useState(active.palette.countdownBg);
  const [buttonBg, setButtonBg] = useState(active.palette.buttonBg);
  const [accentGold, setAccentGold] = useState(active.palette.accentGold);
  const [timeline, setTimeline] = useState<InviteTimelineItem[]>(() =>
    normalizeTimeline(active.defaultData.timeline),
  );
  const [savedMsg, setSavedMsg] = useState("");
  const [published, setPublished] = useState<PublishedInvite[]>(() => getPublishedInvites());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function loadThemeIntoForm(theme: PremiumTheme) {
    setSelectedId(theme.id);
    setName(theme.name);
    setBadge(theme.badge);
    setPrice(String(theme.price));
    setTagline(theme.tagline);
    setPartner1(theme.defaultData.couple[0]);
    setPartner2(theme.defaultData.couple[1]);
    setParent1(theme.defaultData.parents[0]);
    setParent2(theme.defaultData.parents[1]);
    setOccasionHeading(theme.defaultData.occasionHeading ?? "The Wedding Of");
    setOccasionCopy(
      theme.defaultData.occasionCopy ?? "cordially invite you to join the wedding ceremony on",
    );
    setDate(theme.defaultData.date.slice(0, 16));
    setVenue(theme.defaultData.venue);
    setAddress(theme.defaultData.address);
    setDressCode(theme.defaultData.dressCode);
    setPhone(theme.defaultData.phone);
    setCountdownBg(theme.palette.countdownBg);
    setButtonBg(theme.palette.buttonBg);
    setAccentGold(theme.palette.accentGold);
    setTimeline(normalizeTimeline(theme.defaultData.timeline));
    setSavedMsg("");
  }

  function handleSaveTemplate() {
    savePremiumThemeOverride(active.id, {
      name,
      badge,
      price: Number(price) || active.price,
      tagline,
      palette: {
        ...active.palette,
        countdownBg,
        buttonBg,
        accentGold,
      },
      defaultData: {
        ...active.defaultData,
        couple: [partner1, partner2],
        parents: [parent1, parent2],
        occasionHeading: occasionHeading.trim() || "The Wedding Of",
        occasionCopy: occasionCopy.trim() || "cordially invite you to join the wedding ceremony on",
        date: `${date}:00+05:00`,
        venue,
        address,
        dressCode,
        phone,
        timeline: timeline.filter((t) => t.time.trim() || t.title.trim()),
      },
    });
    setThemes(getPremiumThemes());
    setSavedMsg("Template saved! Live on /premium-cards and previews.");
    setTimeout(() => setSavedMsg(""), 3000);
  }

  function handleResetTemplate() {
    const orig = defaultPremiumThemes.find((t) => t.id === active.id);
    if (!orig) return;
    savePremiumThemeOverride(active.id, {
      name: orig.name,
      badge: orig.badge,
      price: orig.price,
      tagline: orig.tagline,
      palette: orig.palette,
      defaultData: orig.defaultData,
    });
    setThemes(getPremiumThemes());
    loadThemeIntoForm(orig);
    setSavedMsg("Reset to default design.");
    setTimeout(() => setSavedMsg(""), 2500);
  }

  function handleGenerateCustomerLink() {
    const slug = createInviteSlug([partner1, partner2]);
    const invite: PublishedInvite = {
      slug,
      themeId: active.id,
      createdAt: new Date().toISOString(),
      data: {
        ...active.defaultData,
        couple: [partner1, partner2],
        parents: [parent1, parent2],
        occasionHeading: occasionHeading.trim() || "The Wedding Of",
        occasionCopy: occasionCopy.trim() || "cordially invite you to join the wedding ceremony on",
        date: `${date}:00+05:00`,
        venue,
        address,
        dressCode,
        phone,
        timeline: timeline.filter((t) => t.time.trim() || t.title.trim()),
      },
    };
    savePublishedInvite(invite);
    setPublished(getPublishedInvites());
    setSavedMsg(`Created link for ${partner1} & ${partner2}: /invite/${slug}`);
  }

  function handleDeleteInvite(slug: string) {
    const next = published.filter((item) => item.slug !== slug);
    localStorage.setItem("milaava-published-invites", JSON.stringify(next));
    setPublished(next);
  }

  function copyUrl(path: string, key: string) {
    const url = `${window.location.origin}${path}`;
    void navigator.clipboard?.writeText(url);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function updateTimelineRow(index: number, field: keyof InviteTimelineItem, value: string) {
    setTimeline((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.55rem 0.75rem",
    borderRadius: 8,
    border: "1px solid #cbd5cb",
    fontSize: "0.92rem",
    marginTop: "0.25rem",
  };

  return (
    <main style={{ maxWidth: 1120, margin: "0 auto", padding: "2rem 1.25rem 4rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: "0.75rem", letterSpacing: "0.14em", color: "#5c705d" }}>
            MILAAVA ADMIN STUDIO
          </p>
          <h1 style={{ margin: "0.2rem 0 0" }}>Edit Premium Invitation Cards</h1>
        </div>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <Link to="/premium-cards" className="text-button">
            View Storefront →
          </Link>
          <Link to="/admin" className="text-button">
            ← Back to Admin
          </Link>
        </div>
      </div>

      {/* Theme Selector Pills */}
      <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => loadThemeIntoForm(theme)}
            style={{
              padding: "0.6rem 1.05rem",
              borderRadius: 999,
              border: `1.5px solid ${theme.id === selectedId ? theme.palette.buttonBg : "#d5dcd5"}`,
              background: theme.id === selectedId ? theme.palette.buttonBg : "#fff",
              color: theme.id === selectedId ? "#fff" : "#2b3d2e",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            {theme.name} · PKR {theme.price.toLocaleString()}
          </button>
        ))}
      </div>

      {/* Full Editor Form */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1rem",
          background: "#fff",
          padding: "1.5rem",
          borderRadius: 16,
          border: "1px solid #e1e6df",
        }}
      >
        <label>
          Card Title
          <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Badge Label
          <input style={inputStyle} value={badge} onChange={(e) => setBadge(e.target.value)} />
        </label>
        <label>
          Price (PKR)
          <input
            style={inputStyle}
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
        <label style={{ gridColumn: "1 / -1" }}>
          Card Tagline
          <input style={inputStyle} value={tagline} onChange={(e) => setTagline(e.target.value)} />
        </label>
        <label>
          Partner 1 Name
          <input
            style={inputStyle}
            value={partner1}
            onChange={(e) => setPartner1(e.target.value)}
          />
        </label>
        <label>
          Partner 2 Name
          <input
            style={inputStyle}
            value={partner2}
            onChange={(e) => setPartner2(e.target.value)}
          />
        </label>
        <label>
          Partner 1 Parents
          <input style={inputStyle} value={parent1} onChange={(e) => setParent1(e.target.value)} />
        </label>
        <label>
          Partner 2 Parents
          <input style={inputStyle} value={parent2} onChange={(e) => setParent2(e.target.value)} />
        </label>
        <label>
          Occasion Heading
          <input
            style={inputStyle}
            placeholder="The Wedding Of"
            value={occasionHeading}
            onChange={(e) => setOccasionHeading(e.target.value)}
          />
        </label>
        <label>
          Invitation Copy
          <input
            style={inputStyle}
            placeholder="cordially invite you to join the wedding ceremony on"
            value={occasionCopy}
            onChange={(e) => setOccasionCopy(e.target.value)}
          />
        </label>
        <label>
          Event Date &amp; Time
          <input
            style={inputStyle}
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Venue Name
          <input style={inputStyle} value={venue} onChange={(e) => setVenue(e.target.value)} />
        </label>
        <label>
          Address
          <input style={inputStyle} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <label>
          Contact Phone
          <input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label style={{ gridColumn: "1 / -1" }}>
          Dress Code
          <input
            style={inputStyle}
            value={dressCode}
            onChange={(e) => setDressCode(e.target.value)}
          />
        </label>

        {/* Theme Colors */}
        <label>
          Countdown Section Color
          <input
            type="color"
            style={{ ...inputStyle, height: 40, padding: 3 }}
            value={countdownBg}
            onChange={(e) => setCountdownBg(e.target.value)}
          />
        </label>
        <label>
          Button Color
          <input
            type="color"
            style={{ ...inputStyle, height: 40, padding: 3 }}
            value={buttonBg}
            onChange={(e) => setButtonBg(e.target.value)}
          />
        </label>
        <label>
          Gold Accent Color
          <input
            type="color"
            style={{ ...inputStyle, height: 40, padding: 3 }}
            value={accentGold}
            onChange={(e) => setAccentGold(e.target.value)}
          />
        </label>

        {/* Timeline Events */}
        <div
          style={{
            gridColumn: "1 / -1",
            borderTop: "1px solid #e6ece6",
            paddingTop: "1rem",
            marginTop: "0.5rem",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.65rem",
            }}
          >
            <strong>Event Timeline</strong>
            <button
              type="button"
              onClick={() =>
                setTimeline((prev) => [...prev, { time: "", title: "", subtitle: "" }])
              }
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                padding: "0.35rem 0.75rem",
                borderRadius: 999,
                border: "1px solid #c5d1c6",
                background: "#f8faf7",
                cursor: "pointer",
                fontSize: "0.8rem",
              }}
            >
              <Plus size={14} /> Add Event
            </button>
          </div>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            {timeline.map((row, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "110px 1fr 1.4fr auto",
                  gap: "0.5rem",
                  alignItems: "center",
                }}
              >
                <input
                  style={{ ...inputStyle, marginTop: 0 }}
                  placeholder="3:30 PM"
                  value={row.time}
                  onChange={(e) => updateTimelineRow(idx, "time", e.target.value)}
                />
                <input
                  style={{ ...inputStyle, marginTop: 0 }}
                  placeholder="Event title"
                  value={row.title}
                  onChange={(e) => updateTimelineRow(idx, "title", e.target.value)}
                />
                <input
                  style={{ ...inputStyle, marginTop: 0 }}
                  placeholder="Subtitle"
                  value={row.subtitle ?? ""}
                  onChange={(e) => updateTimelineRow(idx, "subtitle", e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setTimeline((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove timeline event"
                  style={{
                    border: "1px solid #e2c5c5",
                    background: "#fff5f5",
                    color: "#992b2b",
                    borderRadius: 8,
                    padding: "0.45rem",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            alignItems: "center",
            marginTop: "0.75rem",
          }}
        >
          <button
            type="button"
            onClick={handleSaveTemplate}
            className="primary-button"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
          >
            <Save size={16} /> Save Template Changes
          </button>
          <button
            type="button"
            onClick={handleGenerateCustomerLink}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              padding: "0.75rem 1.25rem",
              borderRadius: 999,
              border: "1.5px solid #223f2c",
              background: "#fff",
              color: "#223f2c",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            <Plus size={16} /> Create Client Link
          </button>
          <button
            type="button"
            onClick={handleResetTemplate}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: "0.65rem 1rem",
              borderRadius: 999,
              border: "1px solid #cbd5cb",
              background: "#f8faf7",
              color: "#435345",
              cursor: "pointer",
              fontSize: "0.86rem",
            }}
          >
            <RotateCcw size={14} /> Reset Default
          </button>
          <Link
            to="/invite/$slug"
            params={{ slug: active.id }}
            target="_blank"
            className="text-button"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
          >
            Preview Live <ExternalLink size={14} />
          </Link>
          {savedMsg && <span style={{ color: "#225e35", fontWeight: 500 }}>{savedMsg}</span>}
        </div>
      </div>

      {/* Customer Shareable Links */}
      <section style={{ marginTop: "2.25rem" }}>
        <h2 style={{ marginBottom: "0.35rem" }}>Client Invite Links ({published.length})</h2>
        <p style={{ margin: "0 0 1rem", color: "#5f6e60", fontSize: "0.9rem" }}>
          Send the <strong>Client Owner Link</strong> (<code>?owner=1</code>) only to the customer
          who ordered — only they will see the Copy Link &amp; WhatsApp Share buttons. Guests
          receive the clean link without share buttons.
        </p>
        {published.length === 0 ? (
          <p style={{ color: "#5f6e60" }}>
            No personalized links yet. Click “Create Client Link” above to generate one.
          </p>
        ) : (
          <div style={{ display: "grid", gap: "0.65rem" }}>
            {published.map((item) => (
              <div
                key={item.slug}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  background: "#fff",
                  padding: "0.9rem 1.15rem",
                  borderRadius: 12,
                  border: "1px solid #e1e6df",
                }}
              >
                <div>
                  <strong>{item.data.couple.join(" & ")}</strong>{" "}
                  <span style={{ color: "#687869", fontSize: "0.86rem" }}>({item.themeId})</span>
                  <div style={{ fontSize: "0.8rem", color: "#3b5941" }}>
                    Guest: /invite/{item.slug}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => copyUrl(`/invite/${item.slug}`, `${item.slug}-guest`)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      padding: "0.42rem 0.8rem",
                      borderRadius: 999,
                      border: "1px solid #c5d1c6",
                      background: "#f8faf7",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                    }}
                  >
                    {copiedKey === `${item.slug}-guest` ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === `${item.slug}-guest` ? "Copied" : "Guest Link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyUrl(`/invite/${item.slug}?owner=1`, `${item.slug}-owner`)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      padding: "0.42rem 0.8rem",
                      borderRadius: 999,
                      border: 0,
                      background: "#223f2c",
                      color: "#fff",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                    }}
                  >
                    {copiedKey === `${item.slug}-owner` ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === `${item.slug}-owner` ? "Copied" : "Client Owner Link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteInvite(item.slug)}
                    aria-label={`Delete ${item.slug}`}
                    style={{
                      border: "1px solid #e2c5c5",
                      background: "#fff5f5",
                      color: "#992b2b",
                      borderRadius: 999,
                      padding: "0.42rem 0.65rem",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
