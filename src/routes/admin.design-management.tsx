import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/routes/admin";

export const Route = createFileRoute("/admin/design-management")({
  component: () => <AdminPage initialModule="Design Management" />,
});
