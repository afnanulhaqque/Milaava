import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/routes/admin";

export const Route = createFileRoute("/admin/categories")({
  component: () => <AdminPage initialModule="Categories" />,
});
