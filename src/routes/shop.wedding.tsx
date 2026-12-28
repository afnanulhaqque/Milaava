import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/wedding")({
  head: () =>
    createPageHead({
      title: "Wedding Invitation Cards | Milaava",
      description:
        "Explore elegant digital and printed wedding invitation cards with custom calligraphy, floral arches, and timeless designs.",
      path: "/shop/wedding",
    }),
  component: () => <ShopPage initialCategory="Wedding" />,
});
