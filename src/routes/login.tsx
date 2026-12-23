import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/PortalLogin";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Customer Login | Milaava" }] }),
  component: LoginPage,
});

function LoginPage() {
  return <PortalLogin portal="customer" />;
}
