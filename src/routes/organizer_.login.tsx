import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/organizer_/login")({
  head: () => ({ meta: [{ title: "Login | Milaava" }] }),
  component: OrganizerLoginRedirect,
});

function OrganizerLoginRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({ to: "/login", replace: true });
  }, [navigate]);

  return null;
}
