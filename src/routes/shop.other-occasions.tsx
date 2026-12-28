import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/other-occasions")({
  head: () =>
    createPageHead({
      title: "Other Occasion Invitation Cards | Milaava",
      description:
        "Discover custom digital and printed invitation cards for graduations, parties, corporate events, and special moments.",
      path: "/shop/other-occasions",
    }),
  component: () => <ShopPage initialCategory="Other" />,
});
