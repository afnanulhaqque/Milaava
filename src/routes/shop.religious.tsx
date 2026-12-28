import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/religious")({
  head: () =>
    createPageHead({
      title: "Religious Invitation Cards | Milaava",
      description:
        "Respectful and serene invitation cards for Eid, Milad, Aqiqah, Quran Khawani, and other religious gatherings.",
      path: "/shop/religious",
    }),
  component: () => <ShopPage initialCategory="Nikkah" />,
});
