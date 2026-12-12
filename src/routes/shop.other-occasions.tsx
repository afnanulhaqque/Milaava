import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";

export const Route = createFileRoute("/shop/other-occasions")({
  head: () => ({ meta: [{ title: "Other Occasion Cards | Moments In Motion" }] }),
  component: () => <ShopPage initialCategory="Other" />,
});
