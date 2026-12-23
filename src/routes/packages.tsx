import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/packages")({
  head: () => ({ meta: [{ title: "Packages | Milaava" }] }),
  component: PackagesPage,
});

function PackagesPage() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({ to: "/shop", replace: true });
  }, [navigate]);

  return null;
}
