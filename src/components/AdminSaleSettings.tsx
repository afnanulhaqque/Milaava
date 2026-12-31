import { useState, useEffect, type FormEvent } from "react";
import { CheckCircle2, RotateCcw, Save, Tag } from "lucide-react";
import {
  DEFAULT_SALE_SETTINGS,
  fetchSaleSettings,
  getSaleStatus,
  readSaleSettings,
  resetSaleSettingsRemote,
  saveSaleSettingsRemote,
  type SaleSettings,
} from "@/data/sale";
import { SaleBannerPreview } from "@/components/SaleBanner";
import { SkeletonBlock } from "@/components/SkeletonCard";

export function AdminSaleSettings() {
  const [form, setForm] = useState<SaleSettings>(DEFAULT_SALE_SETTINGS);
  const [savedMessage, setSavedMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setForm(readSaleSettings());
    let active = true;
    void fetchSaleSettings()
      .then((remote) => {
        if (active) setForm(remote);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof SaleSettings>(key: K, value: SaleSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedMessage("");
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const { settings, synced } = await saveSaleSettingsRemote(form);
    setForm(settings);
    setSaving(false);
    setSavedMessage(
      synced
        ? "Sale settings saved globally — all visitors will now see these colors."
        : "Saved locally, but could not sync to Supabase.",
    );
  }

  async function handleReset() {
    setSaving(true);
    const { settings, synced } = await resetSaleSettingsRemote();
    setForm(settings);
    setSaving(false);
    setSavedMessage(
      synced
        ? "Sale settings reset globally to New Year Sale (50% off, 1 - 15 January 2027)."
        : "Reset locally, but could not sync to Supabase.",
    );
  }

  const status = getSaleStatus(form);
  const statusBadge = {
    active: {
      label: "Active now on storefront",
      classes: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    },
    scheduled: {
      label: `Scheduled (starts ${form.startDate})`,
      classes: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    },
    ended: {
      label: `Ended (${form.endDate})`,
      classes: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    },
    disabled: {
      label: "Disabled",
      classes: "bg-muted text-muted-foreground ring-1 ring-border",
    },
  }[status];

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Loading sale settings" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-44" />
              <SkeletonBlock className="h-4 w-72" />
            </div>
          </div>
          <SkeletonBlock className="h-9 w-32 rounded-lg" />
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <SkeletonBlock className="h-3.5 w-36" />
            <SkeletonBlock className="h-5 w-40 rounded-full" />
          </div>
          <div className="p-4">
            <SkeletonBlock className="h-12 w-full rounded-lg" />
          </div>
        </div>

        <div className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm">
          <SkeletonBlock className="h-16 w-full rounded-lg" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <SkeletonBlock className="h-4 w-28" />
                <SkeletonBlock className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
          <div className="flex justify-end border-t border-border pt-4">
            <SkeletonBlock className="h-10 w-40 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="skeleton-handoff space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Sale Banner Settings</h2>
            <p className="text-sm text-muted-foreground">
              Control the promotional banner displayed above the storefront navbar.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset to Default</span>
        </button>
      </div>

      {/* Live Preview */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Live Banner Preview
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusBadge.classes}`}
          >
            {statusBadge.label}
          </span>
        </div>
        <div className={status === "active" ? "" : "opacity-60"}>
          <SaleBannerPreview settings={form} />
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm"
      >
        {/* Enable Toggle */}
        <div className="flex items-center justify-between rounded-lg border border-border bg-background p-4">
          <div>
            <p className="text-sm font-medium text-foreground">Enable Sale Banner</p>
            <p className="text-xs text-muted-foreground">
              Turn the banner above the navbar on or off.
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => updateField("enabled", e.target.checked)}
              className="peer sr-only"
            />
            <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-5" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Sale Title</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="New Year Sale"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
              required
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Discount Text</span>
            <input
              type="text"
              value={form.discountText}
              onChange={(e) => updateField("discountText", e.target.value)}
              placeholder="50% off"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Discount Percentage (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={form.discountPercent}
              onChange={(e) => {
                const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                updateField("discountPercent", val);
              }}
              placeholder="50"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
            <span className="block text-[11px] text-muted-foreground">
              Automatically applied to product &amp; cart prices when the sale is active.
            </span>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Sale Dates (Display Text)</span>
            <input
              type="text"
              value={form.dateRange}
              onChange={(e) => updateField("dateRange", e.target.value)}
              placeholder="1 - 15 January"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Start Date (Schedule)</span>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => updateField("startDate", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">End Date (Schedule)</span>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => updateField("endDate", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
            <span className="block text-[11px] text-muted-foreground">
              Sale banner &amp; discounted rates automatically activate on Start Date and stop after End Date.
            </span>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Button Text</span>
            <input
              type="text"
              value={form.ctaText}
              onChange={(e) => updateField("ctaText", e.target.value)}
              placeholder="Shop Now"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-sm sm:col-span-2">
            <span className="font-medium text-foreground">Button Link</span>
            <input
              type="text"
              value={form.ctaLink}
              onChange={(e) => updateField("ctaLink", e.target.value)}
              placeholder="/shop"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Background Color</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.bgColor}
                onChange={(e) => updateField("bgColor", e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-border bg-background p-0.5"
              />
              <input
                type="text"
                value={form.bgColor}
                onChange={(e) => updateField("bgColor", e.target.value)}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
              />
            </div>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Text Color</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.textColor}
                onChange={(e) => updateField("textColor", e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-border bg-background p-0.5"
              />
              <input
                type="text"
                value={form.textColor}
                onChange={(e) => updateField("textColor", e.target.value)}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
              />
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="min-h-[20px]">
            {savedMessage && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>{savedMessage}</span>
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Sale Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
