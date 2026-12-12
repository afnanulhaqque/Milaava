import { packageOfferings } from "@/data/packages";

export const packageOptions = packageOfferings.map(({ name, price }) => ({ name, price }));

export const additionalServices = [
  { name: "Names & details", price: 0 },
  { name: "Colours", price: 0 },
  { name: "Venue map", price: 500 },
  { name: "Animated invitation", price: 1000 },
] as const;

export function getPackagePrice(name?: string): number {
  return packageOptions.find((item) => item.name === name)?.price ?? 999;
}

export function getAdditionalServicePrice(name: string): number {
  return additionalServices.find((item) => item.name === name)?.price ?? 0;
}
