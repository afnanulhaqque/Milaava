import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/events")({
  component: () => <AccountPage initialSection="My Events" />,
});
