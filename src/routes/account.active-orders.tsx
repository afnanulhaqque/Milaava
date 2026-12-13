import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/active-orders")({
  component: () => <AccountPage initialSection="Active Orders" />,
});
