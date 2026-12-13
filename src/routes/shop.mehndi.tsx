import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/mehndi")({
  head: () => ({ meta: [{ title: "Mehndi Cards | Milaava" }] }),
  component: () => <ShopPage initialCategory="Mehndi" />,
});
