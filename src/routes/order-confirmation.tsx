import { createFileRoute } from "@tanstack/react-router";
import { OrderSuccessPage } from "@/routes/order-success";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/order-confirmation")({
  head: () =>
    createPageHead({
      title: "Order Confirmation | Milaava",
      path: "/order-confirmation",
      noindex: true,
    }),
  component: OrderSuccessPage,
});
