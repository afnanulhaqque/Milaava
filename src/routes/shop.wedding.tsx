import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/wedding")({
  head: () => ({ meta: [{ title: "Wedding Cards | Moments In Motion" }] }),
  component: () => <ShopPage initialCategory="Wedding" />,
});
