import { createFileRoute } from "@tanstack/react-router";
import { OrderSuccessPage } from "@/routes/order-success";

export const Route = createFileRoute("/order-confirmation")({
  head: () => ({ meta: [{ title: "Order Confirmation | Moments In Motion" }] }),
  component: OrderSuccessPage,
});
