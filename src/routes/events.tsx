import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/events")({
  component: EventRoutes,
});

function EventRoutes() {
  return <Outlet />;
}
