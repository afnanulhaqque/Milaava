import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/orders")({
  component: () => <AccountPage initialSection="My Orders" />,
});
