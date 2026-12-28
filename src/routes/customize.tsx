import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/customize")({
  head: () =>
    createPageHead({
      title: "Customize",
      path: "/shop",
      noindex: true,
    }),
  component: CustomizePage,
});

function CustomizePage() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({ to: "/shop", replace: true });
  }, [navigate]);

  return null;
}
