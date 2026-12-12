import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/downloads")({
  component: () => <AccountPage initialSection="My Downloads" />,
});
