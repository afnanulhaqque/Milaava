import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/PortalLogin";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin_/login")({
  head: () =>
    createPageHead({
      title: "Admin Login | Milaava",
      path: "/admin/login",
      noindex: true,
    }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  return <PortalLogin portal="admin" />;
}
