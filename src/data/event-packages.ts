export const eventPackages = [
  {
    slug: "essential-event",
    name: "Essential Event",
    price: 999,
    description: "For small family gatherings",
    guestLimit: 100,
    activeDays: 30,
    features: [
      "1 event page",
      "Up to 100 guests",
      "Digital invitation",
      "RSVP management",
      "Basic guest list",
      "Event QR code",
      "1 shared photo album",
      "Active for 30 days",
    ],
  },
  {
    slug: "family-celebration",
    name: "Family Celebration",
    price: 2499,
    description: "For weddings and larger family events",
    guestLimit: 500,
    activeDays: 90,
    featured: true,
    features: [
      "1 event with multiple functions",
      "Up to 500 guests",
      "Premium invitation designs",
      "Advanced RSVP management",
      "Family guest groups",
      "Availability polls",
      "Shared photo album",
      "QR check-in",
      "Group order coordination",
      "Active for 90 days",
    ],
  },
  {
    slug: "grand-celebration",
    name: "Grand Celebration",
    price: 5999,
    description: "For large events and wedding celebrations",
    guestLimit: 2000,
    activeDays: 180,
    features: [
      "1 event with multiple functions",
      "Up to 2,000 guests",
      "Premium invitation designs",
      "Advanced RSVP and guest management",
      "Multiple co-organizers",
      "Multiple shared albums",
      "Availability polls",
      "Group order coordination",
      "QR check-in",
      "Event analytics",
      "Priority support",
      "Active for 180 days",
    ],
  },
] as const;

export type EventPackageSlug = (typeof eventPackages)[number]["slug"];

export const COMMERCIAL_RULES = {
  eventsPerPackage: 1,
  allowFreePublishedEvent: false,
  allowFreeDownloadableInvitations: false,
  allowPackageUpgradesByDifference: true,
  allowPaidExtensions: true,
} as const;

export const EXTENSION_PRICE_PER_30_DAYS_INR = 499;

export function getEventPackage(slug: EventPackageSlug) {
  return eventPackages.find((item) => item.slug === slug) ?? eventPackages[0];
}

export function calculatePackageUpgradeDifference(
  currentSlug: EventPackageSlug,
  targetSlug: EventPackageSlug,
) {
  const current = getEventPackage(currentSlug);
  const target = getEventPackage(targetSlug);
  const differenceInr = Math.max(0, target.price - current.price);
  return {
    valid: target.price > current.price,
    differenceInr,
    differenceCents: differenceInr * 100,
  };
}

export function calculateExtensionPrice(days: number) {
  if (days <= 0) return { days: 0, priceInr: 0, priceCents: 0 };
  const blocks = Math.ceil(days / 30);
  const priceInr = blocks * EXTENSION_PRICE_PER_30_DAYS_INR;
  return {
    days,
    priceInr,
    priceCents: priceInr * 100,
  };
}

export function canPublishEvent(paymentStatus: "unpaid" | "paid") {
  return paymentStatus === "paid";
}
