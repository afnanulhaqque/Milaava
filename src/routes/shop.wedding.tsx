import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/wedding")({
  head: () => ({ meta: [{ title: "Wedding Cards | Milaava" }] }),
  component: () => <ShopPage initialCategory="Wedding" />,
});
