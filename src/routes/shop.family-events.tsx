import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/family-events")({
  head: () => ({ meta: [{ title: "Family Event Cards | Milaava" }] }),
  component: () => <ShopPage initialCategory="Family" />,
});
