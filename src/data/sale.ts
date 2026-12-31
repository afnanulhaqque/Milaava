import { useEffect, useState } from "react";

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
      window.removeEventListener(UPDATE_EVENT, handleCustomUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return settings;
}
