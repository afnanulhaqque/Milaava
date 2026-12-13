import type { LaunchCity } from "@/lib/pakistan";

// Advanced Analytics
export interface EventAnalyticsInput {
  invitedCount: number;
  rsvpYesCount: number;
  rsvpNoCount: number;
  checkedInCount: number;
  photoCount: number;
}

export function computeEventAnalytics(input: EventAnalyticsInput) {
  const safeInvited = Math.max(0, input.invitedCount);
  const rsvpRate = safeInvited > 0 ? Math.round((input.rsvpYesCount / safeInvited) * 100) : 0;
  const checkInRate =
    input.rsvpYesCount > 0 ? Math.round((input.checkedInCount / input.rsvpYesCount) * 100) : 0;
  return {
    ...input,
    pendingRsvpCount: Math.max(0, safeInvited - input.rsvpYesCount - input.rsvpNoCount),
    rsvpRatePercent: rsvpRate,
    checkInRatePercent: checkInRate,
  };
}

// Vendor Marketplace
export const VENDOR_CATEGORIES = [
  "Venues",
  "Catering",
  "Photography",
  "Decor",
  "Mehndi Artists",
] as const;

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export interface MarketplaceVendor {
  id: string;
  name: string;
  category: VendorCategory;
  city: LaunchCity;
  startingPricePkr: number;
}

export function filterVendorsByCity(
  vendors: MarketplaceVendor[],
  city: LaunchCity,
  category?: VendorCategory,
) {
  return vendors.filter(
    (v) => v.city === city && (category ? v.category === category : true),
  );
}

// Mobile Application Config
export const MOBILE_APP_CONFIG = {
  appName: "Milaava",
  deepLinkScheme: "milaava://",
  platforms: ["ios", "android"] as const,
  supportsOfflineQrCheckIn: true,
} as const;
