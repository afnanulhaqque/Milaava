import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/nikkah")({
  head: () =>
    createPageHead({
      title: "Nikkah Invitation Cards | Milaava",
      description:
        "Discover graceful Nikkah invitation cards blending Islamic calligraphy, ivory florals, and modern digital sharing.",
      path: "/shop/nikkah",
    }),
  component: () => <ShopPage initialCategory="Nikkah" />,
});
