import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/religious")({
  head: () => ({ meta: [{ title: "Religious Cards | Moments In Motion" }] }),
  component: () => <ShopPage initialCategory="Nikkah" />,
});
