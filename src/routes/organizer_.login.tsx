import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/PortalLogin";

export const Route = createFileRoute("/organizer_/login")({
  head: () => ({ meta: [{ title: "Organizer Login | Milaava" }] }),
  component: OrganizerLoginPage,
});

function OrganizerLoginPage() {
  return <PortalLogin portal="organizer" />;
}
