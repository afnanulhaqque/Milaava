import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/PortalLogin";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () =>
    createPageHead({
      title: "Customer Login | Milaava",
      path: "/login",
      noindex: true,
    }),
  component: LoginPage,
});

function LoginPage() {
  return <PortalLogin portal="customer" />;
}
