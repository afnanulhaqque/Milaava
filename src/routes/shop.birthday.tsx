import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/birthday")({
  head: () => ({ meta: [{ title: "Birthday Cards | Milaava" }] }),
  component: () => <ShopPage initialCategory="Birthday" />,
});
