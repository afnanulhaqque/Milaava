import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/birthday")({
  head: () => ({ meta: [{ title: "Birthday Cards | Moments In Motion" }] }),
  component: () => <ShopPage initialCategory="Birthday" />,
});
