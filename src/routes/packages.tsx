import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/packages")({
  head: () =>
    createPageHead({
      title: "Packages",
      path: "/shop",
      noindex: true,
    }),
  component: PackagesPage,
});

function PackagesPage() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({ to: "/shop", replace: true });
  }, [navigate]);

  return null;
}
