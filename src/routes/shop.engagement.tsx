import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/engagement")({
  head: () => ({ meta: [{ title: "Engagement Cards | Milaava" }] }),
  component: () => <ShopPage initialCategory="Engagement" />,
});
