import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/routes/shop";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/shop/birthday")({
  head: () =>
    createPageHead({
      title: "Birthday Invitation Cards | Milaava",
      description:
        "Fun, stylish, and customizable digital and printed birthday invitation cards for kids, milestones, and adults.",
      path: "/shop/birthday",
    }),
  component: () => <ShopPage initialCategory="Birthday" />,
});
