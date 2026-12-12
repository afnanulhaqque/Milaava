import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/all-cards")({
  head: () => ({ meta: [{ title: "All Cards | Moments In Motion" }] }),
  component: () => <ShopPage initialCategory="All" />,
});
