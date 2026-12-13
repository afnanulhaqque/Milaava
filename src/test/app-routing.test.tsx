import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    "/shop/all-cards",
    "/shop/wedding",
    "/shop/nikkah",
    "/shop/mehndi",
    "/shop/birthday",
    "/shop/engagement",
    "/shop/religious",
    "/shop/family-events",
    "/shop/other-occasions",
    "/events",
    "/events/new",
    "/events/ayesha-hamza-mehndi",
    "/product/royal-mehndi/preview",
    "/product/royal-mehndi/information",
    "/product/royal-mehndi/packages",
    "/payment",
    "/order-confirmation",
    "/account/orders",
    "/account/active-orders",
    "/account/completed-orders",
    "/account/downloads",
    "/account/pending-approvals",
    "/account/wishlist",
    "/account/profile",
    "/account/support",
    "/admin/categories",
    "/admin/products",
    "/admin/packages",
    "/admin/orders",
    "/admin/payments",
    "/admin/customers",
    "/admin/design-management",
    "/admin/revisions",
    "/admin/deliveries",
    "/admin/reports",
  ])("matches the sitemap route %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes(path).at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/events", "/events/"],
    ["/events/new", "/events/new"],
    ["/events/ayesha-hamza-mehndi", "/events/$slug"],
  ])("matches the event flow route %s", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).toBe(routeId);
  });
});
