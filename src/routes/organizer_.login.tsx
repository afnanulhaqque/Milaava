import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/PortalLogin";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/organizer_/login")({
  head: () =>
    createPageHead({
      title: "Organizer Login | Milaava",
      path: "/organizer/login",
      noindex: true,
    }),
  component: OrganizerLoginPage,
});

function OrganizerLoginPage() {
  return <PortalLogin portal="organizer" />;
}
