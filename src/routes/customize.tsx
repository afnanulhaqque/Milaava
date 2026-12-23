import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/customize")({
  head: () => ({ meta: [{ title: "Customize | Milaava" }] }),
  component: CustomizePage,
});

function CustomizePage() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({ to: "/shop", replace: true });
  }, [navigate]);

  return null;
}
