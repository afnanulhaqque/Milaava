import { describe, expect, it } from "vitest";
import {
  COMMERCIAL_RULES,
  calculateExtensionPrice,
  calculatePackageUpgradeDifference,
  canPublishEvent,
} from "@/data/event-packages";

describe("commercial rules", () => {
  it("enforces one event per package and no free paid features", () => {
    expect(COMMERCIAL_RULES.eventsPerPackage).toBe(1);
    expect(COMMERCIAL_RULES.allowFreePublishedEvent).toBe(false);
    expect(COMMERCIAL_RULES.allowFreeDownloadableInvitations).toBe(false);
  });

  it("allows package upgrades by paying the difference", () => {
    expect(calculatePackageUpgradeDifference("essential-event", "family-celebration")).toEqual({
      valid: true,
      differenceInr: 1500,
      differenceCents: 150000,
    });
    expect(calculatePackageUpgradeDifference("grand-celebration", "essential-event")).toEqual({
      valid: false,
      differenceInr: 0,
      differenceCents: 0,
    });
  });

  it("calculates paid extensions beyond the included event period", () => {
    expect(calculateExtensionPrice(30)).toEqual({
      days: 30,
      priceInr: 499,
      priceCents: 49900,
    });
    expect(calculateExtensionPrice(45)).toEqual({
      days: 45,
      priceInr: 998,
      priceCents: 99800,
    });
  });

  it("requires payment to publish an event", () => {
    expect(canPublishEvent("unpaid")).toBe(false);
    expect(canPublishEvent("paid")).toBe(true);
  });
});
