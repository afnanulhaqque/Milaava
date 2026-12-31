import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface SaleSettings {
  enabled: boolean;
  title: string;
  discountText: string;
  discountPercent: number;
  dateRange: string;
  startDate: string;
  endDate: string;
  ctaText: string;
  ctaLink: string;
  bgColor: string;
  textColor: string;
}

const STORAGE_KEY = "milaava_sale_settings_v1";
const UPDATE_EVENT = "milaava:sale-updated";
const SALE_ROW_ID = "default";

interface SaleSettingsRow {
  id: string;
  enabled: boolean;
  title: string;
  discount_text: string;
  discount_percent: number;
  date_range: string;
  start_date: string;
  end_date: string;
  cta_text: string;
  cta_link: string;
  bg_color: string;
  text_color: string;
}

function rowToSettings(row: Partial<SaleSettingsRow>): SaleSettings {
  return {
    enabled: row.enabled ?? DEFAULT_SALE_SETTINGS.enabled,
    title: row.title ?? DEFAULT_SALE_SETTINGS.title,
    discountText: row.discount_text ?? DEFAULT_SALE_SETTINGS.discountText,
    discountPercent: row.discount_percent ?? DEFAULT_SALE_SETTINGS.discountPercent,
    dateRange: row.date_range ?? DEFAULT_SALE_SETTINGS.dateRange,
    startDate: row.start_date ?? DEFAULT_SALE_SETTINGS.startDate,
    endDate: row.end_date ?? DEFAULT_SALE_SETTINGS.endDate,
    ctaText: row.cta_text ?? DEFAULT_SALE_SETTINGS.ctaText,
    ctaLink: row.cta_link ?? DEFAULT_SALE_SETTINGS.ctaLink,
    bgColor: row.bg_color ?? DEFAULT_SALE_SETTINGS.bgColor,
    textColor: row.text_color ?? DEFAULT_SALE_SETTINGS.textColor,
  };
}

function settingsToRow(settings: SaleSettings): SaleSettingsRow {
  return {
    id: SALE_ROW_ID,
    enabled: settings.enabled,
    title: settings.title,
    discount_text: settings.discountText,
    discount_percent: settings.discountPercent,
    date_range: settings.dateRange,
    start_date: settings.startDate,
    end_date: settings.endDate,
    cta_text: settings.ctaText,
    cta_link: settings.ctaLink,
    bg_color: settings.bgColor,
    text_color: settings.textColor,
  };
}

export const DEFAULT_SALE_SETTINGS: SaleSettings = {
  enabled: true,
  title: "New Year Sale",
  discountText: "50% off",
  discountPercent: 50,
  dateRange: "1 - 15 January",
  startDate: "2027-01-01",
  endDate: "2027-01-15",
  ctaText: "Shop Now",
  ctaLink: "/shop",
  bgColor: "#111827",
  textColor: "#f9fafb",
};

export function readSaleSettings(): SaleSettings {
  if (typeof window === "undefined") {
    return DEFAULT_SALE_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SALE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SaleSettings>;
    return {
      ...DEFAULT_SALE_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_SALE_SETTINGS;
  }
}

export function saveSaleSettings(settings: SaleSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: settings }));
  } catch (error) {
    console.error("Failed to save sale settings:", error);
  }
}

export function resetSaleSettings(): SaleSettings {
  saveSaleSettings(DEFAULT_SALE_SETTINGS);
  return DEFAULT_SALE_SETTINGS;
}

export async function fetchSaleSettings(): Promise<SaleSettings> {
  if (typeof window === "undefined" || !supabase) {
    return readSaleSettings();
  }
  try {
    const { data, error } = await supabase
      .from("sale_settings")
      .select("*")
      .eq("id", SALE_ROW_ID)
      .maybeSingle();
    if (error || !data) {
      return readSaleSettings();
    }
    const merged = rowToSettings(data as SaleSettingsRow);
    saveSaleSettings(merged);
    return merged;
  } catch {
    return readSaleSettings();
  }
}

export async function saveSaleSettingsRemote(
  settings: SaleSettings,
): Promise<{ settings: SaleSettings; synced: boolean }> {
  saveSaleSettings(settings);
  if (!supabase) {
    return { settings, synced: false };
  }
  try {
    const row = {
      ...settingsToRow(settings),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from("sale_settings")
      .upsert(row, { onConflict: "id" })
      .select("*")
      .single();
    if (error) {
      throw error;
    }
    const merged = data ? rowToSettings(data as SaleSettingsRow) : settings;
    saveSaleSettings(merged);
    return { settings: merged, synced: true };
  } catch (error) {
    console.error("Failed to sync sale settings to Supabase:", error);
    return { settings, synced: false };
  }
}

export async function resetSaleSettingsRemote(): Promise<{
  settings: SaleSettings;
  synced: boolean;
}> {
  return saveSaleSettingsRemote(DEFAULT_SALE_SETTINGS);
}

export type SaleStatus = "active" | "scheduled" | "ended" | "disabled";

export function getSaleStatus(settings: SaleSettings, now: Date = new Date()): SaleStatus {
  if (!settings.enabled) return "disabled";

  if (settings.startDate) {
    const start = new Date(`${settings.startDate}T00:00:00`);
    if (!Number.isNaN(start.getTime()) && now < start) {
      return "scheduled";
    }
  }

  if (settings.endDate) {
    const end = new Date(`${settings.endDate}T23:59:59`);
    if (!Number.isNaN(end.getTime()) && now > end) {
      return "ended";
    }
  }

  return "active";
}

export const SALE_COUNTDOWN_WINDOW_MS = 12 * 60 * 60 * 1000;

export type SaleCountdown = {
  phase: "starting" | "ending";
  remainingMs: number;
  label: string;
};

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
}

export function getSaleCountdown(
  settings: SaleSettings,
  now: Date = new Date(),
): SaleCountdown | null {
  if (!settings.enabled) return null;

  if (settings.startDate) {
    const start = new Date(`${settings.startDate}T00:00:00`);
    if (!Number.isNaN(start.getTime())) {
      const untilStart = start.getTime() - now.getTime();
      if (untilStart > 0 && untilStart <= SALE_COUNTDOWN_WINDOW_MS) {
        return {
          phase: "starting",
          remainingMs: untilStart,
          label: `Starts in ${formatCountdown(untilStart)}`,
        };
      }
    }
  }

  if (settings.endDate && isSaleActive(settings, now)) {
    const end = new Date(`${settings.endDate}T23:59:59`);
    if (!Number.isNaN(end.getTime())) {
      const untilEnd = end.getTime() - now.getTime();
      if (untilEnd > 0 && untilEnd <= SALE_COUNTDOWN_WINDOW_MS) {
        return {
          phase: "ending",
          remainingMs: untilEnd,
          label: `Ends in ${formatCountdown(untilEnd)}`,
        };
      }
    }
  }

  return null;
}

export function isSaleActive(settings: SaleSettings, now: Date = new Date()): boolean {
  return getSaleStatus(settings, now) === "active";
}

export function getDiscountedPrice(price: number, settings: SaleSettings): number {
  if (!isSaleActive(settings) || !settings.discountPercent || settings.discountPercent <= 0) {
    return price;
  }
  const clamped = Math.min(100, Math.max(0, settings.discountPercent));
  return Math.round(price * (1 - clamped / 100));
}

export function useSaleSettings(): SaleSettings {
  const [settings, setSettings] = useState<SaleSettings>(DEFAULT_SALE_SETTINGS);

  useEffect(() => {
    setSettings(readSaleSettings());
    let active = true;
    void fetchSaleSettings().then((remote) => {
      if (active) setSettings(remote);
    });

    const handleCustomUpdate = (event: Event) => {
      const custom = event as CustomEvent<SaleSettings>;
      if (custom.detail) {
        setSettings(custom.detail);
      } else {
        setSettings(readSaleSettings());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setSettings(readSaleSettings());
      }
    };

    window.addEventListener(UPDATE_EVENT, handleCustomUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      active = false;
      window.removeEventListener(UPDATE_EVENT, handleCustomUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return settings;
}
