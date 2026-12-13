import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/completed-orders")({
  component: () => <AccountPage initialSection="Completed Orders" />,
});
