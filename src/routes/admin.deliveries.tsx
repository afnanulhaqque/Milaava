import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/routes/admin";

export const Route = createFileRoute("/admin/deliveries")({
  component: () => <AdminPage initialModule="Deliveries" />,
});
