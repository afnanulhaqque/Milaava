import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/profile")({
  component: () => <AccountPage initialSection="My Profile" />,
});
