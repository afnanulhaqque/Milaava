import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/engagement")({
  head: () =>
    createPageHead({
      title: "Engagement Invitation Cards | Milaava",
      description:
        "Celebrate your engagement with bespoke digital and printed invitation cards in classic and contemporary styles.",
      path: "/shop/engagement",
    }),
  component: () => <ShopPage initialCategory="Engagement" />,
});
