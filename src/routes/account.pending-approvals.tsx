import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/routes/account";

export const Route = createFileRoute("/account/pending-approvals")({
  component: () => <AccountPage initialSection="Pending Approval" />,
});
