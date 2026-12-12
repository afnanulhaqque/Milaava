import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/nikkah")({
  head: () => ({ meta: [{ title: "Nikkah Cards | Moments In Motion" }] }),
  component: () => <ShopPage initialCategory="Nikkah" />,
});
