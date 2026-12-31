import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  PackageCheck,
  PackageSearch,
  PencilLine,
  ShoppingBag,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { readList, writeList } from "@/data/store";
import { products } from "@/data/products";
import {
  getOrderStatus,
  getRevisionLimit,
  getRevisionsUsed,
  listOrdersRemote,
  readOrder,
  updateOrderRemote,
  type CheckoutOrder,
} from "@/data/orders";
import {
  clearFallbackAccount,
  useAccount,
  writeFallbackAccount,
  type AccountProfile,
} from "@/lib/account";
import { getSupabaseClient, supabase } from "@/lib/supabase";
import { StoreLayout } from "@/components/Storefront";
import { MyEventsSection } from "@/components/MyEventsSection";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/account")({
  head: () =>
    createPageHead({
      title: "My Account",
      path: "/account",
      noindex: true,
    }),
  component: AccountPage,
});

export function AccountPage({ initialSection = "Overview" }: { initialSection?: string }) {
  const { account, loading } = useAccount();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!account) {
      void navigate({ to: "/login", replace: true });
    } else if (account.role === "admin") {
      void navigate({ to: "/admin", replace: true });
    }
  }, [account, loading, navigate]);

  if (loading || !account || account.role === "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading your account...
      </div>
    );
  }

  return <AccountPortalShell initialSection={initialSection} />;
}

function getStatusBadgeClasses(status: string) {
  switch (status) {
    case "Completed":
    case "Ready for Delivery":
    case "Approved":
    case "Paid":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "Awaiting Customer Approval":
    case "Preview Ready":
    case "Revision Requested":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "Designing":
      return "bg-blue-50 text-blue-700 ring-blue-200";
    case "Cancelled":
    case "Refunded":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    default:
      return "bg-muted text-foreground ring-border";
  }
}

function AccountPortalShell({ initialSection = "Overview" }: { initialSection?: string }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const { account, refresh } = useAccount();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const activeSection = pathname.startsWith("/account/orders")
    ? "My Orders"
    : pathname.startsWith("/account/active-orders")
      ? "Active Orders"
      : pathname.startsWith("/account/pending-approvals")
        ? "Pending Approval"
        : pathname.startsWith("/account/completed-orders")
          ? "Completed Orders"
          : pathname.startsWith("/account/events")
            ? "My Events"
            : pathname.startsWith("/account/downloads")
            ? "My Downloads"
            : pathname.startsWith("/account/wishlist")
              ? "Wishlist"
              : pathname.startsWith("/account/profile")
                ? "My Profile"
                : pathname.startsWith("/account/support")
                  ? "Support"
                  : initialSection;

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readList("mim-wishlist"));

  const getCustomerOrder = (): CheckoutOrder | null => {
    const order = readOrder();
    if (!order || !account?.email) return null;
    return order.customer.email.trim().toLowerCase() === account.email.trim().toLowerCase()
      ? order
      : null;
  };

  const [customerOrders, setCustomerOrders] = useState<CheckoutOrder[]>(() => {
    const local = getCustomerOrder();
    return local ? [local] : [];
  });
  const [revisionNote, setRevisionNote] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const [dismissedDeclineIds, setDismissedDeclineIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem("mim-dismissed-declined-orders");
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    const customerEmail = account?.email?.trim().toLowerCase();

    const syncLiveState = () => {
      setWishlistIds(readList("mim-wishlist"));
      if (!customerEmail) {
        setCustomerOrders([]);
        return;
      }
      void listOrdersRemote().then((allOrders) => {
        if (!active) return;
        const matched = allOrders.filter(
          (order) => order.customer.email.trim().toLowerCase() === customerEmail,
        );
        if (matched.length > 0) {
          setCustomerOrders(matched);
        } else {
          const local = getCustomerOrder();
          setCustomerOrders(local ? [local] : []);
        }
      });
    };

    syncLiveState();
    window.addEventListener("storage", syncLiveState);
    window.addEventListener("focus", syncLiveState);
    document.addEventListener("visibilitychange", syncLiveState);
    const interval = window.setInterval(syncLiveState, 10000);
    return () => {
      active = false;
      window.removeEventListener("storage", syncLiveState);
      window.removeEventListener("focus", syncLiveState);
      document.removeEventListener("visibilitychange", syncLiveState);
      window.clearInterval(interval);
    };
  }, [account?.email]);

  const latestOrder = customerOrders[0] ?? null;
  const wishlistItems = products.filter((item) => wishlistIds.includes(item.id));
  const wishlistCount = wishlistIds.length;
  const latestStatus = latestOrder ? getOrderStatus(latestOrder) : null;
  const isCompletedOrder = latestStatus === "Completed" || latestStatus === "Ready for Delivery";
  const isActiveOrder = Boolean(
    latestOrder && latestStatus && !["Completed", "Cancelled", "Refunded"].includes(latestStatus),
  );
  const isPendingApproval =
    latestStatus === "Awaiting Customer Approval" || latestStatus === "Preview Ready";
  const totalOrdersCount = customerOrders.length;
  const activeOrdersCount = customerOrders.filter((order) => {
    const status = getOrderStatus(order);
    return !["Completed", "Cancelled", "Refunded"].includes(status);
  }).length;
  const pendingApprovalCount = customerOrders.filter((order) => {
    const status = getOrderStatus(order);
    return status === "Awaiting Customer Approval" || status === "Preview Ready";
  }).length;

  const initials =
    account?.name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CU";

  const roleLabel =
    account?.role === "admin" || account?.platformRole === "platform_admin"
      ? "Admin"
      : account?.platformRole === "event_organizer"
        ? "Organizer"
        : account?.platformRole === "co_organizer"
          ? "Co-Organizer"
          : "Customer";

  function removeFromWishlist(id: string) {
    const next = wishlistIds.filter((item) => item !== id);
    writeList("mim-wishlist", next);
    setWishlistIds(next);
  }

  async function handleApproveDesign() {
    if (!latestOrder) return;
    const updated = await updateOrderRemote(latestOrder.id, { status: "Approved" });
    if (updated) {
      setCustomerOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setApprovalMessage("Design approved! Our studio will prepare your final files shortly.");
    }
  }

  async function handleRequestRevision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!latestOrder || !revisionNote.trim()) return;
    const currentRequests = latestOrder.revisionRequests ?? [];
    const nextRequest = {
      number: currentRequests.length + 1,
      message: revisionNote.trim(),
      requestedAt: new Date().toISOString(),
    };
    const updated = await updateOrderRemote(latestOrder.id, {
      status: "Revision Requested",
      revisionRequests: [...currentRequests, nextRequest],
    });
    if (updated) {
      setCustomerOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setRevisionNote("");
      setApprovalMessage("Revision request sent to our designer.");
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileSaved(false);
    setProfileError("");
    const form = new FormData(event.currentTarget);
    const nextAccount: AccountProfile = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
    };

    try {
      if (supabase) {
        const { error } = await getSupabaseClient().auth.updateUser({
          data: { full_name: nextAccount.name, phone: nextAccount.phone },
        });
        if (error) throw error;
      } else {
        writeFallbackAccount(nextAccount);
      }

      refresh(nextAccount);
      setProfileSaved(true);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Your profile could not be updated.",
      );
    }
  }

  async function logout() {
    setLogoutError("");
    try {
      if (supabase) {
        const { error } = await getSupabaseClient().auth.signOut();
        if (error) throw error;
      } else {
        clearFallbackAccount();
      }
      await navigate({ to: "/login" });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "We could not sign you out.");
    }
  }

  const sections: Array<{
    label: string;
    icon: typeof LayoutDashboard;
    to:
      | "/account"
      | "/account/orders"
      | "/account/active-orders"
      | "/account/pending-approvals"
      | "/account/completed-orders"
      | "/account/events"
      | "/account/downloads"
      | "/account/wishlist"
      | "/account/profile"
      | "/account/support";
    badge?: number | undefined;
  }> = [
    { label: "Overview", icon: LayoutDashboard, to: "/account" },
    { label: "My Orders", icon: ShoppingBag, to: "/account/orders", badge: totalOrdersCount || undefined },
    { label: "Active Orders", icon: PackageSearch, to: "/account/active-orders", badge: activeOrdersCount || undefined },
    { label: "Pending Approval", icon: Clock3, to: "/account/pending-approvals", badge: pendingApprovalCount || undefined },
    { label: "Completed Orders", icon: CheckCircle2, to: "/account/completed-orders" },
    { label: "My Events", icon: CalendarDays, to: "/account/events" },
    { label: "My Downloads", icon: Download, to: "/account/downloads" },
    { label: "Wishlist", icon: Heart, to: "/account/wishlist", badge: wishlistCount || undefined },
    { label: "My Profile", icon: UserRound, to: "/account/profile" },
    { label: "Support", icon: LifeBuoy, to: "/account/support" },
  ];

  const stepIndex = !latestStatus
    ? 0
    : ["Completed", "Ready for Delivery"].includes(latestStatus)
      ? 3
      : ["Awaiting Customer Approval", "Preview Ready", "Approved"].includes(latestStatus)
        ? 2
        : ["Designing", "Revision Requested", "Paid"].includes(latestStatus)
          ? 1
          : 0;

  const showDeclineModal = Boolean(
    latestOrder &&
      latestStatus === "Cancelled" &&
      !dismissedDeclineIds.includes(latestOrder.id),
  );

  function dismissDeclineModal() {
    if (!latestOrder) return;
    const next = Array.from(new Set([...dismissedDeclineIds, latestOrder.id]));
    setDismissedDeclineIds(next);
    try {
      window.localStorage.setItem("mim-dismissed-declined-orders", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  return (
    <StoreLayout>
      {/* Popup Modal when Admin declines an order */}
      {showDeclineModal && latestOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-declined-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <Clock3 className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={dismissDeclineModal}
                aria-label="Close notification"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h2 id="order-declined-title" className="mt-4 text-lg font-semibold text-foreground">
              Order Declined
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We're sorry, your order{" "}
              <span className="font-semibold text-foreground">{latestOrder.id}</span> has been
              declined by the admin. If you have any questions or would like to re-submit your
              payment, please contact our support team.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <a
                href={`https://wa.me/923457837766?text=${encodeURIComponent(
                  `Assalam-o-Alaikum, my order ${latestOrder.id} was declined. Please assist me.`,
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={dismissDeclineModal}
                className="inline-flex items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted/70"
              >
                Contact Support
              </a>
              <button
                type="button"
                onClick={dismissDeclineModal}
                className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Okay, got it
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-10 xl:px-14 text-foreground">
        {/* Clean Website-Native Account Hero */}
        <div className="flex flex-col gap-5 border-b border-border/70 pb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground shadow-sm">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                My Account
              </p>
              <h1 className="truncate text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Welcome back, {account?.name?.split(" ")[0] || "Guest"}
              </h1>
              <p className="truncate text-sm text-muted-foreground">{account?.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/events/new"
              search={{}}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              <CalendarDays className="h-4 w-4" />
              <span>Create Event</span>
            </Link>
            <Link
              to="/shop"
              search={{}}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Browse Designs</span>
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {/* In-portal notification when order is cancelled */}
        {latestOrder && latestStatus === "Cancelled" && (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Order cancelled</p>
              <p className="mt-0.5 text-rose-700">
                Your order <span className="font-medium">{latestOrder.id}</span> has been cancelled.
                Please contact support if you have any questions.
              </p>
            </div>
          </div>
        )}

        {/* Horizontal Pill Navigation */}
        <nav
          className="flex flex-wrap gap-2 py-5"
          aria-label="Customer account sections"
        >
          {sections.map(({ label, icon: Icon, to, badge }) => {
            const isActive = activeSection === label;
            return (
              <Link
                key={label}
                to={to}
                className={`inline-flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-full px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border/80 bg-card text-muted-foreground hover:border-primary/30 hover:bg-accent/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
                {badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive ? "bg-card/20 text-primary-foreground" : "bg-muted text-foreground"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        <main className="pb-8">
            {activeSection === "Overview" && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <KpiCard
                    label="My Orders"
                    value={String(totalOrdersCount)}
                    icon={ShoppingBag}
                    to="/account/orders"
                    hint="Total placed"
                  />
                  <KpiCard
                    label="Active Orders"
                    value={String(activeOrdersCount)}
                    icon={PackageSearch}
                    to="/account/active-orders"
                    hint="In progress"
                  />
                  <KpiCard
                    label="Pending Approval"
                    value={String(pendingApprovalCount)}
                    icon={Clock3}
                    to="/account/pending-approvals"
                    hint={pendingApprovalCount > 0 ? "Action required" : "All caught up"}
                  />
                  <KpiCard
                    label="Wishlist"
                    value={String(wishlistCount)}
                    icon={Heart}
                    to="/account/wishlist"
                    hint="Saved designs"
                  />
                </div>

                {/* Recent Order Tracker */}
                <div className="rounded-xl border border-border bg-card shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/80">
                        Recent order
                      </p>
                      <h2 className="text-base font-semibold text-foreground">
                        {latestOrder ? latestOrder.id : "No orders yet"}
                      </h2>
                    </div>
                    {latestOrder && (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                          latestStatus || "Pending Payment",
                        )}`}
                      >
                        {latestStatus || "Pending Payment"}
                      </span>
                    )}
                  </div>

                  {latestOrder ? (
                    <div className="space-y-6 p-5">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          { label: "Received", icon: CheckCircle2 },
                          { label: "Designing", icon: PencilLine },
                          { label: "Approval", icon: Clock3 },
                          { label: "Complete", icon: Download },
                        ].map((step, idx) => {
                          const Icon = step.icon;
                          const done = idx <= stepIndex;
                          const current = idx === stepIndex;
                          return (
                            <div
                              key={step.label}
                              className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm ${
                                current
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : done
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    : "border-border bg-background text-muted-foreground/80"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              <span className="font-medium">{step.label}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4 text-sm">
                        <div className="text-muted-foreground">
                          <span className="font-medium text-foreground">
                            {latestOrder.items.map((i) => i.name).join(", ") || "Invitation suite"}
                          </span>
                          {" · "}
                          PKR {latestOrder.total.toLocaleString()}
                          {latestOrder.trackingNumber &&
                            !["Pending Payment", "Payment Verification", "Cancelled"].includes(
                              latestStatus || "",
                            ) && (
                              <>
                                {" · "}
                                <span className="font-medium text-foreground">
                                  Tracking ID: {latestOrder.trackingNumber}
                                </span>
                              </>
                            )}
                        </div>
                        <Link
                          to="/orders"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground hover:bg-background"
                        >
                          View order details
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-medium text-foreground">
                        You haven't placed an order yet
                      </p>
                      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                        Browse our wedding, mehndi, and nikkah invitation suites to get started.
                      </p>
                      <Link
                        to="/shop"
                        search={{}}
                        className="mt-4 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        Explore designs
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeSection === "My Orders" && (
              <OrderSection
                title="My Orders"
                subtitle="All purchased invitations and order history."
                order={latestOrder}
                emptyText="You have not placed any orders yet. All purchased invitations will appear here."
              />
            )}

            {activeSection === "Active Orders" && (
              <OrderSection
                title="Active Orders"
                subtitle="Orders currently being designed or awaiting approval."
                order={isActiveOrder ? latestOrder : null}
                emptyText="No active orders right now. Orders currently being designed appear here."
              />
            )}

            {activeSection === "Pending Approval" && (
              <SectionCard
                title="Pending Approval"
                subtitle="Review your latest design preview and approve or request revisions."
              >
                {latestOrder && isPendingApproval ? (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-background p-4 ring-1 ring-border/70">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {latestOrder.items.map((i) => i.name).join(", ") || "Invitation suite"}
                        </p>
                        <p className="text-base font-semibold text-foreground">{latestOrder.id}</p>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                          latestStatus || "",
                        )}`}
                      >
                        {latestStatus}
                      </span>
                    </div>

                    {latestOrder.preview?.url && (
                      <div className="overflow-hidden rounded-xl border border-border bg-background p-4">
                        <img
                          src={latestOrder.preview.url}
                          alt={`Preview v${latestOrder.preview.version}`}
                          className="mx-auto max-h-80 rounded-lg object-contain shadow-sm"
                        />
                        <p className="mt-3 text-center text-xs text-muted-foreground">
                          Preview v{latestOrder.preview.version} ·{" "}
                          {getRevisionsUsed(latestOrder)}/{getRevisionLimit(latestOrder)} revisions
                          used
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleApproveDesign}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve Design
                      </button>
                      <Link
                        to="/orders"
                        className="inline-flex items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
                      >
                        View Full Details
                      </Link>
                    </div>

                    <form
                      className="space-y-3 border-t border-border pt-5"
                      onSubmit={handleRequestRevision}
                    >
                      <label className="block text-sm font-medium text-foreground">
                        Need changes? Request a revision
                      </label>
                      <textarea
                        className="w-full rounded-lg border border-border bg-card p-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                        rows={3}
                        placeholder="Describe the changes you'd like (names, date, colors, wording)..."
                        value={revisionNote}
                        onChange={(e) => setRevisionNote(e.target.value)}
                      />
                      <button
                        type="submit"
                        disabled={!revisionNote.trim()}
                        className="inline-flex items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Submit Revision Request
                      </button>
                    </form>

                    {approvalMessage && (
                      <p
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700"
                        role="status"
                      >
                        {approvalMessage}
                      </p>
                    )}
                  </div>
                ) : (
                  <EmptyState
                    icon={Clock3}
                    title="No previews waiting for your approval"
                    description="When our designer uploads your invitation preview, you can review and approve it here."
                    actionLabel="View my orders"
                    actionTo="/account/orders"
                  />
                )}
              </SectionCard>
            )}

            {activeSection === "Completed Orders" && (
              <OrderSection
                title="Completed Orders"
                subtitle="Finished invitations ready for download or delivery."
                order={isCompletedOrder ? latestOrder : null}
                emptyText="No completed orders yet. Finished orders will appear here."
              />
            )}

            {activeSection === "My Events" && <MyEventsSection />}

            {activeSection === "My Downloads" && (
              <SectionCard title="My Downloads" subtitle="Access your purchased digital card files.">
                {latestOrder?.format !== "Printed" ? (
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                      <Download className="h-6 w-6" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/80">
                        Digital Delivery
                      </p>
                      <h3 className="text-base font-semibold text-foreground">
                        {latestOrder
                          ? (latestOrder.items[0]?.name ?? "Invitation card")
                          : "Your invitation files"}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {latestOrder
                          ? "Final files will become available after payment verification and design approval."
                          : "Completed digital card files will appear here."}
                      </p>
                      <div className="flex flex-wrap gap-2.5 pt-2">
                        {latestOrder && (
                          <a
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground hover:bg-background"
                            href="/__l5e/assets-v1/ad8c711f-6585-4c70-9182-c95eb2f14de7/riwaayat-cover.png"
                            download
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download preview
                          </a>
                        )}
                        <Link
                          to="/shop"
                          search={{}}
                          className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                        >
                          Browse designs
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <EmptyState
                    icon={PackageCheck}
                    title="Printed order"
                    description="Tracking, production and courier delivery are available from order details."
                    actionLabel="Track order"
                    actionTo="/track-order"
                  />
                )}
              </SectionCard>
            )}

            {activeSection === "Wishlist" && (
              <SectionCard title="Wishlist" subtitle="Saved invitation designs for later.">
                {wishlistItems.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {wishlistItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-sm"
                      >
                        <div>
                          <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                            {item.category}
                          </span>
                          <h3 className="mt-2.5 text-sm font-semibold text-foreground">
                            {item.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {item.description}
                          </p>
                          <p className="mt-3 text-sm font-semibold text-foreground">
                            PKR {item.price.toLocaleString()}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
                          <Link
                            to="/product/$id"
                            params={{ id: item.id }}
                            className="flex-1 rounded-lg bg-primary px-3 py-1.5 text-center text-xs font-medium text-primary-foreground hover:bg-primary/90"
                          >
                            View design
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(item.id)}
                            aria-label={`Remove ${item.name} from wishlist`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Heart}
                    title="No saved designs yet"
                    description="Save invitations you love for later."
                    actionLabel="Explore designs"
                    actionTo="/shop"
                  />
                )}
              </SectionCard>
            )}

            {activeSection === "My Profile" && (
              <SectionCard title="My Profile" subtitle="Update your personal contact details.">
                <form className="max-w-lg space-y-4" onSubmit={saveProfile}>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Full name
                    </label>
                    <input
                      name="name"
                      defaultValue={account?.name || ""}
                      required
                      className="w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Email address
                    </label>
                    <input
                      name="email"
                      type="email"
                      defaultValue={account?.email || ""}
                      required
                      className="w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Phone number
                    </label>
                    <input
                      name="phone"
                      type="tel"
                      defaultValue={account?.phone || ""}
                      placeholder="03XX XXX XXXX"
                      className="w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                  </div>
                  <div className="pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      Save changes
                    </button>
                  </div>
                  {profileSaved && (
                    <p
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm text-emerald-700"
                      role="status"
                    >
                      Your profile has been updated.
                    </p>
                  )}
                  {profileError && (
                    <p
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700"
                      role="alert"
                    >
                      {profileError}
                    </p>
                  )}
                </form>
              </SectionCard>
            )}

            {activeSection === "Support" && (
              <SectionCard
                title="Customer Support"
                subtitle="Get help with your order, customization, or delivery."
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <a
                    href="https://wa.me/923457837766"
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-border hover:bg-background"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">WhatsApp support</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">Mon–Sat, 10am–6pm</p>
                    </div>
                  </a>
                  <a
                    href="mailto:hello@milaava.pk"
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-border hover:bg-background"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Email us</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">hello@milaava.pk</p>
                    </div>
                  </a>
                  <Link
                    to="/orders"
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-border hover:bg-background"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
                      <PackageCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Track an order</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">Check progress by order ID</p>
                    </div>
                  </Link>
                </div>
              </SectionCard>
            )}
        </main>
      </div>
    </StoreLayout>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  to,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof ShoppingBag;
  to:
    | "/account/orders"
    | "/account/active-orders"
    | "/account/pending-approvals"
    | "/account/wishlist";
}) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:border-border"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </Link>
  );
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
}: {
  icon: typeof ShoppingBag;
  title: string;
  description: string;
  actionLabel: string;
  actionTo: "/shop" | "/account/orders" | "/track-order";
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">{description}</p>
      <Link
        to={actionTo}
        className="mt-4 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
      >
        {actionLabel}
      </Link>
    </div>
  );
}

function OrderSection({
  title,
  subtitle,
  order,
  emptyText,
}: {
  title: string;
  subtitle: string;
  order: CheckoutOrder | null;
  emptyText: string;
}) {
  const status = order ? getOrderStatus(order) : "Pending Payment";
  return (
    <SectionCard title={title} subtitle={subtitle}>
      {order ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className="pb-3 pr-4">Order ID</th>
                <th className="pb-3 pr-4">Design</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Total</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-foreground">{order.id}</td>
                <td className="py-3.5 pr-4 text-foreground">
                  <div>{order.items.map((i) => i.name).join(", ") || "Invitation suite"}</div>
                  <div className="text-xs text-muted-foreground">
                    {order.items[0]?.packageName ?? "Standard"}
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString("en-PK", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="py-3.5 pr-4 font-medium text-foreground">
                  PKR {order.total.toLocaleString()}
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                      status,
                    )}`}
                  >
                    {status}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      to="/orders"
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background"
                    >
                      Track
                    </Link>
                    {order.finalFilesUrl && (
                      <a
                        href={order.finalFilesUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        <Download className="h-3 w-3" />
                        Files
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={PackageCheck}
          title={emptyText}
          description="Explore our collection to create your next invitation."
          actionLabel="Shop invitations"
          actionTo="/shop"
        />
      )}
    </SectionCard>
  );
}
