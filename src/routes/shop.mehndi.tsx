import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/mehndi")({
  head: () =>
    createPageHead({
      title: "Mehndi Invitation Cards | Milaava",
      description:
        "Vibrant marigold, floral, and festive Mehndi invitation cards ready to customize for WhatsApp, web, or print.",
      path: "/shop/mehndi",
    }),
  component: () => <ShopPage initialCategory="Mehndi" />,
});
