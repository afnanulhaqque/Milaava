import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/family-events")({
  head: () =>
    createPageHead({
      title: "Family Event Invitation Cards | Milaava",
      description:
        "Warm, thoughtfully designed invitation cards for anniversaries, reunions, housewarmings, and family gatherings.",
      path: "/shop/family-events",
    }),
  component: () => <ShopPage initialCategory="Family" />,
});
