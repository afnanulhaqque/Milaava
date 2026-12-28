import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/all-cards")({
  head: () =>
    createPageHead({
      title: "All Invitation Cards | Milaava",
      description:
        "Browse the complete Milaava collection of digital and printed invitation cards for every occasion.",
      path: "/shop/all-cards",
    }),
  component: () => <ShopPage initialCategory="All" />,
});
