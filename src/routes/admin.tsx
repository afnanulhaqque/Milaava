import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { HoldToConfirmButton } from "../components/HoldToConfirmButton";
import {
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  MoreHorizontal,
  Package,
  Palette,
  Plus,
  Search,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  getRevisionLimit,
  getRevisionsUsed,
  listOrdersRemote,
  readOrder,
  updateOrder,
  updateOrderRemote,
  type CheckoutOrder,
  type OrderStatus,
} from "@/data/orders";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { clearFallbackAccount, useAccount } from "@/lib/account";
import { getSupabaseClient, supabase } from "@/lib/supabase";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { AdminCardEditor } from "@/components/AdminCardEditor";
import { AdminEventsManager } from "@/components/AdminEventsManager";
import { AdminSaleSettings } from "@/components/AdminSaleSettings";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () =>
    createPageHead({
      title: "Admin Dashboard",
      path: "/admin",
      noindex: true,
    }),
  component: AdminPage,
});

function generateTrackingNumber(orderId?: string): string {
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  const base = orderId
    ? orderId.replace(/^MIM-/, "").slice(-4).toUpperCase()
    : Date.now().toString(36).slice(-4).toUpperCase();
  return `MLV-TRK-${base}${randomPart}`;
}

function getStatusBadgeClasses(status: string) {
  switch (status) {
    case "Completed":
    case "Ready for Delivery":
    case "Approved":
    case "Paid":
    case "Verified":
    case "Active":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "Awaiting Customer Approval":
    case "Preview Ready":
    case "Revision Requested":
    case "Pending":
    case "Pending Payment":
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

export function AdminPage({ initialModule = "Dashboard" }: { initialModule?: string }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isPremiumInvitesRoute = pathname.startsWith("/admin/premium-invites");
  const { account, loading: accountLoading } = useAccount();
  const [activeModule, setActiveModule] = useState(initialModule);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<CheckoutOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [finalFilesUrl, setFinalFilesUrl] = useState("");
  const [message, setMessage] = useState("");

  const order =
    orders.find((item) => item.id === selectedOrderId) ?? orders[0] ?? null;

  useEffect(() => {
    const syncOrder = async () => {
      const remoteOrders = await listOrdersRemote();
      const localOrder = readOrder();
      const mergedOrders =
        remoteOrders.length > 0 ? remoteOrders : localOrder ? [localOrder] : [];
      setOrders(mergedOrders);
      const currentOrder =
        mergedOrders.find((item) => item.id === selectedOrderId) ??
        mergedOrders[0] ??
        null;
      setPreviewUrl((prev) => prev || currentOrder?.preview?.url || "");
      setFinalFilesUrl((prev) => prev || currentOrder?.finalFilesUrl || "");
    };
    void syncOrder();
    window.addEventListener("storage", syncOrder);
    window.addEventListener("focus", syncOrder);
    document.addEventListener("visibilitychange", syncOrder);
    const interval = window.setInterval(() => void syncOrder(), 5000);
    return () => {
      window.removeEventListener("storage", syncOrder);
      window.removeEventListener("focus", syncOrder);
      document.removeEventListener("visibilitychange", syncOrder);
      window.clearInterval(interval);
    };
  }, [selectedOrderId]);

  useEffect(() => {
    if (!accountLoading && !account) {
      void navigate({ to: "/login" });
    }
  }, [account, accountLoading, navigate]);

  if (accountLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking administrator access...
      </div>
    );
  }

  if (!account) return null;

  if (account.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
            Access Restricted
          </p>
          <h1 className="mt-2 text-xl font-semibold text-foreground">
            Administrator access required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have permission to manage the Milaava workspace.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/admin/login"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Admin login
            </Link>
            <Link
              to="/account"
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
            >
              Go to my account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function saveOrderUpdate(update: Partial<CheckoutOrder>) {
    if (!order) return;
    const updated = updateOrder(order.id, update);
    if (updated) {
      setOrders((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    } else {
      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? { ...item, ...update } : item)),
      );
    }
    void updateOrderRemote(order.id, update).then((remote) => {
      if (remote) {
        setOrders((prev) =>
          prev.map((item) => (item.id === remote.id ? remote : item)),
        );
      }
    });
  }

  function handleSelectOrder(nextOrder: CheckoutOrder) {
    setSelectedOrderId(nextOrder.id);
    setPreviewUrl(nextOrder.preview?.url || "");
    setFinalFilesUrl(nextOrder.finalFilesUrl || "");
    setMessage("");
  }

  function changeStatus(status: OrderStatus) {
    const nextTracking =
      status === "Paid"
        ? order?.trackingNumber || generateTrackingNumber(order?.id)
        : undefined;
    saveOrderUpdate({
      status,
      ...(status === "Paid"
        ? {
            paymentStatus: "verified" as const,
            ...(nextTracking ? { trackingNumber: nextTracking } : {}),
          }
        : {}),
      ...(status === "Cancelled" ? { notificationSentAt: new Date().toISOString() } : {}),
    });
    const labels: Partial<Record<OrderStatus, string>> = {
      Paid: `Payment confirmed. Tracking ID generated: ${nextTracking}. You can now start designing.`,
      Designing: "Order moved to Designing.",
      Completed: "Order marked as Completed.",
      Cancelled: "Order declined. Customer will be informed via popup notification in the portal.",
    };
    if (labels[status]) setMessage(labels[status]!);
  }

  function uploadPreview(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  }

  function publishPreview() {
    if (!order || !previewUrl.trim()) return;
    const nextVersion = (order.preview?.version ?? 0) + 1;
    saveOrderUpdate({
      preview: {
        url: previewUrl.trim(),
        version: nextVersion,
        uploadedAt: new Date().toISOString(),
      },
      status: "Awaiting Customer Approval",
      notificationSentAt: new Date().toISOString(),
    });
    setMessage(`Preview v${nextVersion} uploaded and customer notified.`);
  }

  function notifyCustomer() {
    if (!order?.preview) return;
    saveOrderUpdate({ notificationSentAt: new Date().toISOString() });
    setMessage("Customer notification sent.");
  }

  function prepareFinalFiles() {
    if (!order || !finalFilesUrl.trim()) return;
    saveOrderUpdate({
      finalFilesUrl: finalFilesUrl.trim(),
      finalFilesReadyAt: new Date().toISOString(),
      status: "Ready for Delivery",
    });
    setMessage("Final files are ready for delivery.");
  }

  async function clearAllOrders() {
    if (orders.length === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to clear all ${orders.length} order(s) from the database?`,
    );
    if (!confirmed) return;
    try {
      if (supabase) {
        const ids = orders.map((item) => item.id);
        const { error } = await supabase.from("orders").delete().in("id", ids);
        if (error) throw error;
      }
      setOrders([]);
      setSelectedOrderId(null);
      setPreviewUrl("");
      setFinalFilesUrl("");
      setMessage("All orders cleared.");
    } catch (err) {
      console.error("Failed to clear order table:", err);
    }
  }

  const revisionsUsed = order ? getRevisionsUsed(order) : 0;
  const revisionLimit = order ? getRevisionLimit(order) : 0;

  async function logout() {
    try {
      if (supabase) {
        const { error } = await getSupabaseClient().auth.signOut();
        if (error) throw error;
      } else {
        clearFallbackAccount();
      }
      await navigate({ to: "/login" });
    } catch (error) {
      console.error("Could not sign out.", error);
    }
  }

  const adminInitials =
    account.name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "SA";

  const modules = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Categories", icon: FolderTree },
    { label: "Products", icon: Palette },
    { label: "Orders", icon: ShoppingBag },
    { label: "Customers", icon: Users },
    { label: "Payments", icon: CreditCard },
    { label: "Design Management", icon: SlidersHorizontal },
    { label: "Revisions", icon: MessageSquareText },
    { label: "Deliveries", icon: Send },
    { label: "Events", icon: CalendarDays },
    { label: "Sale Settings", icon: Tag },
    { label: "Reports", icon: BarChart3 },
  ];

  const filteredModules = modules.filter(({ label }) =>
    searchQuery.trim() ? label.toLowerCase().includes(searchQuery.trim().toLowerCase()) : true,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
          <div className="flex h-16 items-center justify-between border-b border-border px-5">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                M
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-foreground">Milaava</p>
                <p className="text-[11px] text-muted-foreground">Studio Admin</p>
              </div>
            </Link>
            <Link
              to="/"
              title="Open storefront"
              className="rounded-md p-1.5 text-muted-foreground/80 hover:bg-accent hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="border-b border-border/60 p-3">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground/80" />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Filter modules..."
                aria-label="Filter admin modules"
                className="w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:bg-card focus:outline-none"
              />
            </label>
          </div>

          <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Admin modules">
            {filteredModules.map(({ label, icon: Icon }) => {
              const isActive = !isPremiumInvitesRoute && activeModule === label;
              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => {
                    setActiveModule(label);
                    if (isPremiumInvitesRoute) void navigate({ to: "/admin" });
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}

            <div className="my-2 border-t border-border/60 pt-2">
              <Link
                to="/admin/premium-invites"
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isPremiumInvitesRoute
                    ? "bg-primary text-primary-foreground"
                    : "text-amber-700 hover:bg-amber-50"
                }`}
              >
                <Star className="h-4 w-4 shrink-0" />
                <span>Premium Cards</span>
              </Link>
            </div>
          </nav>

          <div className="border-t border-border p-3">
            <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-background p-2 ring-1 ring-border/70">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {adminInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">
                  {account.name || "Admin"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">{account.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation menu">
            <div
              className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-sidebar shadow-2xl">
              <div className="flex h-16 items-center justify-between border-b border-border px-4">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                    M
                  </div>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold text-foreground">Milaava</p>
                    <p className="text-[11px] text-muted-foreground">Studio Admin</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="border-b border-border/60 p-3">
                <label className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground/80" />
                  <input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Filter modules..."
                    aria-label="Filter admin modules"
                    className="w-full rounded-lg border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:bg-card focus:outline-none"
                  />
                </label>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin mobile modules">
                {filteredModules.map(({ label, icon: Icon }) => {
                  const isActive = !isPremiumInvitesRoute && activeModule === label;
                  return (
                    <button
                      type="button"
                      key={label}
                      onClick={() => {
                        setActiveModule(label);
                        setMobileMenuOpen(false);
                        if (isPremiumInvitesRoute) void navigate({ to: "/admin" });
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
                <div className="my-2 border-t border-border/60 pt-2">
                  <Link
                    to="/admin/premium-invites"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isPremiumInvitesRoute
                        ? "bg-primary text-primary-foreground"
                        : "text-amber-700 hover:bg-amber-50"
                    }`}
                  >
                    <Star className="h-4 w-4 shrink-0" />
                    <span>Premium Cards</span>
                  </Link>
                </div>
              </nav>
              <div className="border-t border-border p-3">
                <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-background p-2 ring-1 ring-border/70">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {adminInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {account.name || "Admin"}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">{account.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                aria-expanded={mobileMenuOpen}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-accent lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
                  Admin / {isPremiumInvitesRoute ? "Premium Cards" : activeModule}
                </p>
                <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
                  {isPremiumInvitesRoute ? "Premium Cards" : activeModule}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-background"
              >
                <Bell className="h-4 w-4" />
                {order && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-card" />
                )}
              </button>
              <div
                className="hidden h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground sm:flex"
                title={account.name || account.email}
              >
                {adminInitials}
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground hover:bg-rose-50 hover:text-rose-700 lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          {/* Mobile Nav */}
          <nav
            className="flex gap-1.5 overflow-x-auto border-b border-border bg-card px-4 py-2 lg:hidden"
            aria-label="Admin modules mobile"
          >
            {modules.map(({ label }) => {
              const isActive = activeModule === label;
              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => setActiveModule(label)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <Link
              to="/admin/premium-invites"
              className="shrink-0 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700"
            >
              Premium Cards
            </Link>
          </nav>

          {/* Content */}
          <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
            {isPremiumInvitesRoute ? (
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <Outlet />
              </div>
            ) : (
              <>
                {activeModule === "Dashboard" && (
                  <DashboardModule
                    order={order}
                    revisionsUsed={revisionsUsed}
                    revisionLimit={revisionLimit}
                    onOpenOrders={() => setActiveModule("Orders")}
                  />
                )}
                {activeModule === "Categories" && <CategoriesModule />}
                {activeModule === "Sale Settings" && <AdminSaleSettings />}
                {activeModule === "Products" && (
                  <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <AdminCardEditor />
                  </div>
                )}
                {activeModule === "Orders" && (
                  <OrdersModule
                    orders={orders}
                    order={order}
                    onSelectOrder={handleSelectOrder}
                    revisionsUsed={revisionsUsed}
                    revisionLimit={revisionLimit}
                    previewUrl={previewUrl}
                    finalFilesUrl={finalFilesUrl}
                    message={message}
                    setPreviewUrl={setPreviewUrl}
                    setFinalFilesUrl={setFinalFilesUrl}
                    uploadPreview={uploadPreview}
                    publishPreview={publishPreview}
                    notifyCustomer={notifyCustomer}
                    prepareFinalFiles={prepareFinalFiles}
                    changeStatus={changeStatus}
                    onClearOrders={clearAllOrders}
                  />
                )}
                {activeModule === "Customers" && <CustomersModule order={order} />}
                {activeModule === "Payments" && (
                  <PaymentsModule order={order} changeStatus={changeStatus} />
                )}
                {activeModule === "Design Management" && (
                  <div className="space-y-6">
                    <CustomizationModule order={order} />
                    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                      <AdminCardEditor />
                    </div>
                    <DesignReviewsModule
                      order={order}
                      previewUrl={previewUrl}
                      setPreviewUrl={setPreviewUrl}
                      uploadPreview={uploadPreview}
                      publishPreview={publishPreview}
                    />
                  </div>
                )}
                {activeModule === "Revisions" && <RevisionsModule order={order} />}
                {activeModule === "Deliveries" && (
                  <DeliveryModule
                    order={order}
                    finalFilesUrl={finalFilesUrl}
                    setFinalFilesUrl={setFinalFilesUrl}
                    prepareFinalFiles={prepareFinalFiles}
                    changeStatus={changeStatus}
                    message={message}
                  />
                )}
                {activeModule === "Events" && (
                  <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <AdminEventsManager />
                  </div>
                )}
                {activeModule === "Reports" && (
                  <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <AnalyticsDashboard />
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function PanelCard({
  title,
  action,
  onAction,
  children,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {action && (
          <button
            type="button"
            onClick={onAction}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {action}
          </button>
        )}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function DashboardModule({
  order,
  revisionsUsed,
  revisionLimit,
  onOpenOrders,
}: {
  order: CheckoutOrder | null;
  revisionsUsed: number;
  revisionLimit: number;
  onOpenOrders: () => void;
}) {
  const [ordersData, setOrdersData] = useState<
    Array<{ total: number; status: string; created_at: string }>
  >([]);
  const [customerCount, setCustomerCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      if (!supabase) return;
      try {
        const [{ data: orders }, { count: customers }] = await Promise.all([
          supabase.from("orders").select("total, status, created_at"),
          supabase
            .from("user_profiles")
            .select("user_id", { count: "exact", head: true })
            .eq("role", "customer"),
        ]);
        if (!active) return;
        setOrdersData(
          ((orders ?? []) as Array<{ total: number; status: string; created_at: string }>).map(
            (row) => ({
              total: Number(row.total ?? 0),
              status: row.status ?? "Pending Payment",
              created_at: row.created_at,
            }),
          ),
        );
        setCustomerCount(customers ?? 0);
      } catch (err) {
        console.error("Failed to load dashboard metrics:", err);
      }
    }
    void loadDashboard();
    return () => {
      active = false;
    };
  }, [order?.id, order?.status, order?.paymentStatus]);

  const activeOrders = ordersData.filter(
    (o) => o.status !== "Cancelled" && o.status !== "Refunded",
  );
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = ordersData.length;
  const pendingCount = ordersData.filter((o) =>
    [
      "Pending Payment",
      "Payment Verification",
      "Awaiting Customer Approval",
      "Preview Ready",
      "Revision Requested",
    ].includes(o.status),
  ).length;

  const designingCount = ordersData.filter(
    (o) => o.status === "Designing" || o.status === "Revision Requested",
  ).length;
  const awaitingCount = ordersData.filter(
    (o) => o.status === "Awaiting Customer Approval" || o.status === "Preview Ready",
  ).length;
  const readyCount = ordersData.filter((o) => o.status === "Ready for Delivery").length;
  const completedCount = ordersData.filter((o) => o.status === "Completed").length;
  const cancelledCount = ordersData.filter((o) => o.status === "Cancelled").length;

  const stats = [
    {
      label: "Revenue",
      value: `PKR ${totalRevenue.toLocaleString()}`,
      note: `${activeOrders.length} active order${activeOrders.length === 1 ? "" : "s"}`,
      positive: true,
      icon: BarChart3,
    },
    {
      label: "Orders",
      value: String(totalOrders),
      note: cancelledCount > 0 ? `${cancelledCount} cancelled` : "Live from database",
      positive: cancelledCount === 0,
      icon: ShoppingBag,
    },
    {
      label: "Customers",
      value: String(customerCount),
      note: "Registered customers",
      positive: true,
      icon: Users,
    },
    {
      label: "Pending",
      value: String(pendingCount),
      note: pendingCount > 0 ? "Needs attention" : "All caught up",
      positive: pendingCount === 0,
      icon: MessageSquareText,
    },
  ];

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyTotals = Array.from({ length: 12 }, () => 0);
  for (const o of activeOrders) {
    const d = new Date(o.created_at);
    if (!Number.isNaN(d.getTime())) {
      monthlyTotals[d.getMonth()] = (monthlyTotals[d.getMonth()] ?? 0) + o.total;
    }
  }
  const maxMonthTotal = Math.max(...monthlyTotals, 0);
  const heights = monthlyTotals.map((val) =>
    maxMonthTotal > 0 ? Math.max(Math.round((val / maxMonthTotal) * 100), val > 0 ? 6 : 0) : 0,
  );

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, note, positive, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{label}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
            <p
              className={`mt-1 text-xs font-medium ${
                positive ? "text-emerald-600" : "text-amber-600"
              }`}
            >
              {note}
            </p>
          </div>
        ))}
      </div>

      {/* Charts & Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PanelCard title="Revenue overview" action="This year">
            <div className="mb-5 flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-foreground">
                PKR {totalRevenue.toLocaleString()}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Live total
              </span>
            </div>
            <div
              className="flex h-44 items-end gap-2 sm:gap-3"
              aria-label="Monthly revenue chart"
            >
              {heights.map((height, index) => (
                <div key={months[index]} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-36 w-full items-end rounded-t-md bg-muted">
                    <span
                      className="w-full rounded-t-md bg-primary transition-all hover:bg-primary/80"
                      style={{ height: `${height}%` }}
                      title={`${months[index]}: PKR ${(monthlyTotals[index] ?? 0).toLocaleString()}`}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground/80">{months[index]}</span>
                </div>
              ))}
            </div>
          </PanelCard>
        </div>

        <PanelCard title="Order status" action="View all" onAction={onOpenOrders}>
          <div className="space-y-3">
            <StatusRow label="Designing" value={designingCount} dotClass="bg-blue-500" />
            <StatusRow label="Awaiting approval" value={awaitingCount} dotClass="bg-amber-500" />
            <StatusRow label="Ready for delivery" value={readyCount} dotClass="bg-emerald-500" />
            <StatusRow label="Completed" value={completedCount} dotClass="bg-primary" />
            <StatusRow label="Cancelled" value={cancelledCount} dotClass="bg-rose-500" />
          </div>
        </PanelCard>
      </div>

      {/* Recent Order Table */}
      <PanelCard title="Recent orders" action="Manage orders" onAction={onOpenOrders}>
        {order ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Order</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Revisions</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                        {order.customer.fullName.slice(0, 1)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{order.customer.fullName}</p>
                        <p className="text-xs text-muted-foreground">{order.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-foreground">
                      {order.items.map((item) => item.name).join(", ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.items[0]?.packageName ?? "Premium"} package
                    </p>
                  </td>
                  <td className="py-3 pr-4 font-medium text-foreground">
                    PKR {order.total.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">
                    {revisionsUsed}/{revisionLimit}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                        order.status ?? "Pending Payment",
                      )}`}
                    >
                      {order.status ?? "Pending Payment"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={onOpenOrders}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyAdminState
            icon={Package}
            text="No recent order yet. Checkout orders will appear here."
          />
        )}
      </PanelCard>
    </div>
  );
}

function StatusRow({
  label,
  value,
  dotClass,
}: {
  label: string;
  value: number;
  dotClass: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-background px-3.5 py-2.5 ring-1 ring-border/60">
      <div className="flex items-center gap-2.5">
        <span className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
        <span className="text-sm text-foreground">{label}</span>
      </div>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}

function EmptyAdminState({ icon: Icon, text }: { icon: typeof Package; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

const DEFAULT_CATEGORIES = [
  { name: "Wedding", count: 8 },
  { name: "Mehndi", count: 5 },
  { name: "Nikkah", count: 4 },
  { name: "Birthday", count: 3 },
  { name: "Engagement", count: 6 },
  { name: "Walima", count: 4 },
];

function CategoriesModule() {
  const [categories, setCategories] = useState<Array<{ name: string; count: number }>>(() => {
    try {
      const saved = window.localStorage.getItem("milaava_admin_categories");
      if (saved) return JSON.parse(saved) as Array<{ name: string; count: number }>;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CATEGORIES;
  });
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");

  function persist(next: Array<{ name: string; count: number }>) {
    setCategories(next);
    try {
      window.localStorage.setItem("milaava_admin_categories", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  function handleAddCategory(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) return;
    persist([...categories, { name: trimmed, count: 0 }]);
    setNewName("");
    setShowAdd(false);
  }

  function handleDeleteCategory(name: string) {
    persist(categories.filter((c) => c.name !== name));
  }

  return (
    <PanelCard
      title={`Product categories (${categories.length})`}
      action={showAdd ? "Cancel" : "Add category"}
      onAction={() => setShowAdd((prev) => !prev)}
    >
      {showAdd && (
        <form onSubmit={handleAddCategory} className="mb-4 flex flex-wrap gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category name (e.g. Dholki, Bridal Shower)"
            autoFocus
            className="min-w-55 flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Save category
          </button>
        </form>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.name}
            className="flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-brand-marigold/60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
                <FolderTree className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{category.name}</p>
                <p className="text-xs text-muted-foreground">{category.count} designs</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteCategory(category.name)}
              className="rounded-lg p-1.5 text-muted-foreground/80 hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Delete ${category.name}`}
              title={`Delete ${category.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}

type OrderCategoryKey =
  | "Active"
  | "New"
  | "Confirm Payment"
  | "In Progress"
  | "Cancelled"
  | "All";

const ORDER_CATEGORY_TABS: Array<{ key: OrderCategoryKey; label: string; description: string }> = [
  { key: "Active", label: "Active", description: "All ongoing & open orders" },
  { key: "New", label: "New", description: "Newly placed unpaid orders" },
  { key: "Confirm Payment", label: "Confirm Payment", description: "Awaiting payment verification" },
  { key: "In Progress", label: "In Progress", description: "Paid, designing & review" },
  { key: "Cancelled", label: "Cancelled", description: "Cancelled or refunded orders" },
  { key: "All", label: "All", description: "Every order" },
];

function matchesOrderCategory(item: CheckoutOrder, category: OrderCategoryKey): boolean {
  const status = item.status ?? "Pending Payment";
  const isCancelled = status === "Cancelled" || status === "Refunded";
  const isCompleted = status === "Completed";

  switch (category) {
    case "All":
      return true;
    case "Active":
      return !isCancelled && !isCompleted;
    case "New":
      return status === "Pending Payment";
    case "Confirm Payment":
      return (
        status === "Payment Verification" ||
        (status === "Pending Payment" && item.paymentStatus !== "verified")
      );
    case "In Progress":
      return [
        "Paid",
        "Designing",
        "Preview Ready",
        "Awaiting Customer Approval",
        "Revision Requested",
        "Approved",
        "Ready for Delivery",
      ].includes(status);
    case "Cancelled":
      return isCancelled;
    default:
      return true;
  }
}

function OrdersModule(props: {
  orders: CheckoutOrder[];
  order: CheckoutOrder | null;
  onSelectOrder: (order: CheckoutOrder) => void;
  revisionsUsed: number;
  revisionLimit: number;
  previewUrl: string;
  finalFilesUrl: string;
  message: string;
  setPreviewUrl: (value: string) => void;
  setFinalFilesUrl: (value: string) => void;
  uploadPreview: (event: ChangeEvent<HTMLInputElement>) => void;
  publishPreview: () => void;
  notifyCustomer: () => void;
  prepareFinalFiles: () => void;
  changeStatus: (status: OrderStatus) => void;
  onClearOrders: () => Promise<void> | void;
}) {
  const [activeCategory, setActiveCategory] = useState<OrderCategoryKey>("Active");
  const [orderSearch, setOrderSearch] = useState("");

  const categoryCounts = ORDER_CATEGORY_TABS.reduce<Record<OrderCategoryKey, number>>(
    (acc, tab) => {
      acc[tab.key] = props.orders.filter((item) => matchesOrderCategory(item, tab.key)).length;
      return acc;
    },
    {
      Active: 0,
      New: 0,
      "Confirm Payment": 0,
      "In Progress": 0,
      Cancelled: 0,
      All: 0,
    },
  );

  const query = orderSearch.trim().toLowerCase();
  const filteredOrders = props.orders.filter((item) => {
    if (!matchesOrderCategory(item, activeCategory)) return false;
    if (!query) return true;
    const itemsText = item.items.map((i) => i.name).join(" ").toLowerCase();
    return (
      item.id.toLowerCase().includes(query) ||
      item.customer.fullName.toLowerCase().includes(query) ||
      item.customer.email.toLowerCase().includes(query) ||
      itemsText.includes(query)
    );
  });

  const selectedOrder =
    filteredOrders.find((item) => item.id === props.order?.id) ??
    filteredOrders[0] ??
    null;

  return (
    <div className="space-y-4">
      <PanelCard
        title={`Order management (${props.orders.length})`}
        {...(props.orders.length > 0
          ? { action: "Clear table", onAction: () => void props.onClearOrders() }
          : {})}
      >
        <div className="space-y-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
            {ORDER_CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              const count = categoryCounts[tab.key];
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  title={tab.description}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-background text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="relative flex w-full max-w-sm items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground/80" />
              <input
                value={orderSearch}
                onChange={(event) => setOrderSearch(event.target.value)}
                placeholder="Search by order ID, customer, or item..."
                aria-label="Search orders"
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:bg-card focus:outline-none"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredOrders.length}</span>{" "}
              {filteredOrders.length === 1 ? "order" : "orders"} in{" "}
              <span className="font-semibold text-foreground">{activeCategory}</span>
            </p>
          </div>

          {props.orders.length === 0 ? (
            <EmptyAdminState
              icon={Package}
              text="No orders are available yet. Create an order from checkout to begin production."
            />
          ) : filteredOrders.length === 0 ? (
            <EmptyAdminState
              icon={Package}
              text={`No orders found in "${activeCategory}"${query ? ` matching "${orderSearch}"` : ""}.`}
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Orders List */}
              <div className="space-y-2 lg:col-span-4 lg:max-h-[700px] lg:overflow-y-auto lg:pr-1">
                {filteredOrders.map((item) => {
                  const isSelected = selectedOrder?.id === item.id;
                  const status = item.status ?? "Pending Payment";
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => props.onSelectOrder(item)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                          : "border-border bg-background/60 hover:border-border hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
                            {item.id}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                            {item.customer.fullName}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                            status,
                          )}`}
                        >
                          {status}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate text-xs text-muted-foreground">
                        {item.items.map((i) => i.name).join(", ")}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">
                          PKR {item.total.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {item.items[0]?.packageName ?? "Premium"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Order Detail */}
              <div className="lg:col-span-8">
                {selectedOrder && selectedOrder.status === "Cancelled" ? (
                  <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-background p-5 ring-1 ring-border/70">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/80">
                        Order {selectedOrder.id}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-foreground">
                        {selectedOrder.customer.fullName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedOrder.items.map((item) => item.name).join(", ")}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                        "Cancelled",
                      )}`}
                    >
                      Cancelled
                    </span>
                  </div>
                ) : selectedOrder ? (
                  <div className="space-y-5 rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-background p-4 ring-1 ring-border/70">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/80">
                          Order {selectedOrder.id}
                        </p>
                        <h3 className="mt-0.5 text-base font-semibold text-foreground">
                          {selectedOrder.customer.fullName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedOrder.items.map((item) => item.name).join(", ")}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                          selectedOrder.status ?? "Pending Payment",
                        )}`}
                      >
                        {selectedOrder.status ?? "Pending Payment"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <MetaBox
                        label="Package"
                        value={selectedOrder.items[0]?.packageName ?? "Premium"}
                      />
                      <MetaBox
                        label="Revisions"
                        value={`${getRevisionsUsed(selectedOrder)} / ${getRevisionLimit(selectedOrder)} used`}
                      />
                      <MetaBox
                        label="Customer"
                        value={selectedOrder.customer.whatsapp || selectedOrder.customer.email}
                      />
                      <MetaBox
                        label="Event"
                        value={selectedOrder.event?.names ?? "Not provided"}
                      />
                    </div>

                    {selectedOrder.revisionRequests?.length ? (
                      <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                          Revision requests
                        </h4>
                        {selectedOrder.revisionRequests.map((request) => (
                          <p key={request.number} className="text-sm text-amber-900">
                            <strong className="font-semibold">Revision {request.number}:</strong>{" "}
                            {request.message}
                          </p>
                        ))}
                      </div>
                    ) : null}

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => props.changeStatus("Paid")}
                        disabled={
                          selectedOrder.paymentStatus === "verified" ||
                          selectedOrder.status === "Paid" ||
                          selectedOrder.status === "Completed"
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Confirm payment
                      </button>
                      <HoldToConfirmButton
                        onConfirm={() => props.changeStatus("Cancelled")}
                        disabled={
                          selectedOrder.paymentStatus === "verified" ||
                          selectedOrder.status === "Completed"
                        }
                        holdingLabel="Keep holding to cancel..."
                        confirmedLabel="Order cancelled"
                        className="rounded-lg border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Hold to decline order
                      </HoldToConfirmButton>
                      <button
                        type="button"
                        onClick={() => props.changeStatus("Designing")}
                        disabled={selectedOrder.status === "Completed"}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Palette className="h-3.5 w-3.5 text-blue-600" />
                        Start / continue design
                      </button>
                      <button
                        type="button"
                        onClick={() => props.changeStatus("Completed")}
                        disabled={selectedOrder.status === "Completed"}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Complete order
                      </button>
                    </div>

                    <div className="space-y-4 rounded-xl border border-border p-4">
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">
                          Watermarked preview
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Upload a preview or paste a secure preview URL. The customer-facing view
                          adds a watermark overlay.
                        </p>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-medium text-foreground">
                          Preview image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={props.uploadPreview}
                            className="mt-1.5 block w-full rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-foreground"
                          />
                        </label>
                        <label className="block text-xs font-medium text-foreground">
                          Preview URL
                          <input
                            value={props.previewUrl}
                            onChange={(event) => props.setPreviewUrl(event.target.value)}
                            placeholder="https://..."
                            className="mt-1.5 w-full rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:outline-none"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={props.publishPreview}
                          disabled={!props.previewUrl.trim()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Upload preview & notify
                        </button>
                        {selectedOrder.preview && (
                          <button
                            type="button"
                            onClick={props.notifyCustomer}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground hover:bg-background"
                          >
                            <Bell className="h-3.5 w-3.5" />
                            Resend notification
                          </button>
                        )}
                      </div>
                    </div>

                    {selectedOrder.status === "Approved" && (
                      <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                        <div>
                          <h4 className="text-sm font-semibold text-foreground">Final files</h4>
                          <p className="text-xs text-muted-foreground">
                            Prepare the approved artwork and add the final delivery URL.
                          </p>
                        </div>
                        <input
                          value={props.finalFilesUrl}
                          onChange={(event) => props.setFinalFilesUrl(event.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-ring focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={props.prepareFinalFiles}
                          disabled={!props.finalFilesUrl.trim()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Package className="h-3.5 w-3.5" />
                          Mark final files ready
                        </button>
                      </div>
                    )}

                    {props.message && (
                      <p
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700"
                        role="status"
                      >
                        {props.message}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </PanelCard>
    </div>
  );
}

function MetaBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function CustomersModule({ order }: { order: CheckoutOrder | null }) {
  const [dbCustomers, setDbCustomers] = useState<
    Array<{ id: string; name: string; email: string; phone: string; orders: number }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadCustomers() {
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }
      try {
        const [{ data: profiles }, { data: users }] = await Promise.all([
          supabase
            .from("user_profiles")
            .select("user_id, display_name, phone, role")
            .eq("role", "customer"),
          supabase.from("users").select("id, email"),
        ]);

        if (!active) return;

        const emailById = new Map<string, string>();
        for (const u of (users ?? []) as Array<{ id: string; email: string }>) {
          emailById.set(u.id, u.email ?? "");
        }

        const orderEmail = order?.customer.email?.trim().toLowerCase() ?? "";
        const rows = ((profiles ?? []) as Array<{
          user_id: string;
          display_name: string | null;
          phone: string | null;
          role: string;
        }>).map((p) => {
          const email = emailById.get(p.user_id) ?? "";
          const orderCount =
            orderEmail && email.trim().toLowerCase() === orderEmail ? 1 : 0;
          return {
            id: p.user_id,
            name: p.display_name?.trim() || email.split("@")[0] || "Customer",
            email: email || "—",
            phone: p.phone?.trim() || "—",
            orders: orderCount,
          };
        });

        setDbCustomers(rows);
      } catch (err) {
        console.error("Failed to load customers from Supabase:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadCustomers();
    return () => {
      active = false;
    };
  }, [order?.customer.email]);

  async function handleClearTable() {
    if (dbCustomers.length === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to clear all ${dbCustomers.length} customer record(s) from the database?`,
    );
    if (!confirmed) return;
    try {
      if (supabase) {
        const ids = dbCustomers.map((c) => c.id);
        const { error } = await supabase
          .from("user_profiles")
          .delete()
          .in("user_id", ids)
          .eq("role", "customer");
        if (error) throw error;
      }
      setDbCustomers([]);
    } catch (err) {
      console.error("Failed to clear customer table:", err);
    }
  }

  return (
    <PanelCard
      title={`Customer management (${dbCustomers.length})`}
      {...(dbCustomers.length > 0
        ? { action: "Clear table", onAction: () => void handleClearTable() }
        : {})}
    >
      {loading ? (
        <EmptyAdminState icon={Users} text="Loading customers..." />
      ) : dbCustomers.length === 0 ? (
        <EmptyAdminState
          icon={Users}
          text="0 customers yet. Customers will appear here automatically once they sign up and log in as a customer."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Phone</th>
                <th className="pb-3 pr-4">Orders</th>
                <th className="pb-3 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {dbCustomers.map((row) => (
                <tr key={row.id} className="hover:bg-muted/50">
                  <td className="py-3 pr-4 font-medium text-foreground">{row.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{row.email}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{row.phone}</td>
                  <td className="py-3 pr-4 font-medium text-foreground">{row.orders}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-muted-foreground/80 hover:bg-accent hover:text-foreground"
                      aria-label="Customer options"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PanelCard>
  );
}

function PaymentsModule({
  order,
  changeStatus,
}: {
  order: CheckoutOrder | null;
  changeStatus: (status: OrderStatus) => void;
}) {
  const [rows, setRows] = useState<
    Array<{
      id: string;
      customer_name: string;
      payment_method: string;
      total: number;
      payment_status: "pending" | "verified";
      status: string;
      transaction_reference: string | null;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadPayments() {
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("orders")
          .select(
            "id, customer_name, payment_method, total, payment_status, status, transaction_reference",
          )
          .not("status", "in", "(Cancelled,Refunded)")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!active) return;
        setRows(
          ((data ?? []) as Array<{
            id: string;
            customer_name: string;
            payment_method: string;
            total: number;
            payment_status: "pending" | "verified";
            status: string;
            transaction_reference: string | null;
          }>)
            .filter(
              (r) =>
                !(
                  order?.id === r.id &&
                  (order.status === "Cancelled" || order.status === "Refunded")
                ),
            )
            .map((r) => ({ ...r, total: Number(r.total ?? 0) })),
        );
      } catch (err) {
        console.error("Failed to load payment verifications:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadPayments();
    return () => {
      active = false;
    };
  }, [order?.id, order?.status, order?.paymentStatus]);

  useEffect(() => {
    if (order?.id && (order.status === "Cancelled" || order.status === "Refunded")) {
      setRows((prev) => prev.filter((row) => row.id !== order.id));
    }
  }, [order?.id, order?.status]);

  async function handleVerify(orderId: string) {
    setVerifyingId(orderId);
    try {
      const targetTracking = generateTrackingNumber(orderId);
      await updateOrderRemote(orderId, {
        status: "Paid",
        paymentStatus: "verified",
        trackingNumber: targetTracking,
      });
      setRows((prev) =>
        prev.map((row) =>
          row.id === orderId ? { ...row, payment_status: "verified", status: "Paid" } : row,
        ),
      );
      if (order?.id === orderId) {
        changeStatus("Paid");
      }
    } catch (err) {
      console.error("Failed to verify payment:", err);
    } finally {
      setVerifyingId(null);
    }
  }

  async function handleClearTable() {
    if (rows.length === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to clear all ${rows.length} payment verification record(s) from the database?`,
    );
    if (!confirmed) return;
    try {
      if (supabase) {
        const ids = rows.map((r) => r.id);
        const { error } = await supabase.from("orders").delete().in("id", ids);
        if (error) throw error;
      }
      setRows([]);
    } catch (err) {
      console.error("Failed to clear payment verification table:", err);
    }
  }

  return (
    <PanelCard
      title={`Payment verification (${rows.length})`}
      {...(rows.length > 0
        ? { action: "Clear table", onAction: () => void handleClearTable() }
        : {})}
    >
      {loading ? (
        <EmptyAdminState icon={CreditCard} text="Loading transactions..." />
      ) : rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Method</th>
                <th className="pb-3 pr-4">Reference</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-muted/50">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-foreground">{row.customer_name || "Customer"}</p>
                    <p className="text-xs text-muted-foreground">{row.id}</p>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{row.payment_method}</td>
                  <td className="py-3 pr-4 text-xs text-muted-foreground">
                    {row.transaction_reference || "—"}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-foreground">
                    PKR {row.total.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                        row.payment_status === "verified" ? "Verified" : "Pending",
                      )}`}
                    >
                      {row.payment_status === "verified" ? "Verified" : "Pending"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleVerify(row.id)}
                      disabled={row.payment_status === "verified" || verifyingId === row.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {verifyingId === row.id ? "Verifying..." : "Verify"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyAdminState
          icon={CreditCard}
          text="No transactions available for verification."
        />
      )}
    </PanelCard>
  );
}

function CustomizationModule({ order }: { order: CheckoutOrder | null }) {
  return (
    <PanelCard title="Submitted customization" action="Export">
      {order?.event ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetaBox label="Names" value={order.event.names || "Not provided"} />
          <MetaBox label="Event type" value={order.event.eventType || "Not provided"} />
          <MetaBox label="Date" value={order.event.date || "Not provided"} />
          <MetaBox label="Venue" value={order.event.venue || "Not provided"} />
        </div>
      ) : (
        <EmptyAdminState
          icon={SlidersHorizontal}
          text="No submitted customization details yet."
        />
      )}
    </PanelCard>
  );
}

function DesignReviewsModule(props: {
  order: CheckoutOrder | null;
  previewUrl: string;
  setPreviewUrl: (value: string) => void;
  uploadPreview: (event: ChangeEvent<HTMLInputElement>) => void;
  publishPreview: () => void;
}) {
  return (
    <PanelCard title="Design review uploads" action="View history">
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Add a preview image or URL for customer approval.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-foreground">
            Preview image
            <input
              type="file"
              accept="image/*"
              onChange={props.uploadPreview}
              className="mt-1.5 block w-full rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-foreground"
            />
          </label>
          <label className="block text-xs font-medium text-foreground">
            Preview URL
            <input
              value={props.previewUrl}
              onChange={(event) => props.setPreviewUrl(event.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-ring focus:outline-none"
            />
          </label>
        </div>
        <button
          type="button"
          onClick={props.publishPreview}
          disabled={!props.previewUrl.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          Publish preview
        </button>
      </div>
    </PanelCard>
  );
}

function RevisionsModule({ order }: { order: CheckoutOrder | null }) {
  return (
    <PanelCard title="Revision requests" action="Revision limits">
      {order?.revisionRequests?.length ? (
        <div className="space-y-3">
          {order.revisionRequests.map((request) => (
            <div
              key={request.number}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Revision {request.number}
                  <span className="ml-2 text-xs font-normal text-muted-foreground/80">
                    {request.requestedAt}
                  </span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{request.message}</p>
              </div>
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background"
              >
                Mark resolved
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyAdminState
          icon={MessageSquareText}
          text="No revision requests are currently pending."
        />
      )}
    </PanelCard>
  );
}

function DeliveryModule(props: {
  order: CheckoutOrder | null;
  finalFilesUrl: string;
  setFinalFilesUrl: (value: string) => void;
  prepareFinalFiles: () => void;
  changeStatus: (status: OrderStatus) => void;
  message: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopyLink() {
    if (!props.finalFilesUrl.trim()) return;
    try {
      await navigator.clipboard.writeText(props.finalFilesUrl.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <PanelCard title="Final file delivery">
      {!props.order ? (
        <EmptyAdminState
          icon={Send}
          text="No active order for delivery yet. Final file delivery will appear here when an order is placed."
        />
      ) : (
        <div className="space-y-6">
          {/* Order Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {props.order.id}
                </span>
                {props.order.trackingNumber && (
                  <span className="rounded-md bg-background px-2 py-0.5 text-[11px] font-medium text-foreground ring-1 ring-border">
                    Tracking: {props.order.trackingNumber}
                  </span>
                )}
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {props.order.customer.fullName}
              </h3>
              <p className="truncate text-xs text-muted-foreground">
                {props.order.items.map((item) => item.name).join(", ") || "Invitation suite"}
              </p>
            </div>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                props.order.status ?? "Pending Payment",
              )}`}
            >
              {props.order.status ?? "Pending Payment"}
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Left: Delivery Link & Actions */}
            <div className="space-y-4 rounded-xl border border-border bg-card p-5 lg:col-span-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground">Delivery Package URL</h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  Paste the Google Drive, Dropbox, or direct download link for the approved high-resolution files.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={props.finalFilesUrl}
                  onChange={(event) => props.setFinalFilesUrl(event.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="flex-1 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-ring focus:bg-card focus:outline-none"
                />
                {props.finalFilesUrl.trim() && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyLink()}
                      className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/70"
                    >
                      {copied ? "Copied!" : "Copy"}
                    </button>
                    <a
                      href={props.finalFilesUrl.trim()}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-muted/70"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-border/60 pt-4">
                <button
                  type="button"
                  onClick={props.prepareFinalFiles}
                  disabled={!props.finalFilesUrl.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Mark ready for delivery
                </button>
                <button
                  type="button"
                  onClick={() => props.changeStatus("Completed")}
                  disabled={props.order.status === "Completed"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground hover:bg-muted/70 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Complete order
                </button>
              </div>

              {props.order.finalFilesReadyAt && (
                <p className="text-[11px] text-muted-foreground">
                  Last updated: {new Date(props.order.finalFilesReadyAt).toLocaleString("en-PK")}
                </p>
              )}
            </div>

            {/* Right: Share Channels */}
            <div className="space-y-3 rounded-xl border border-border bg-card p-5">
              <div>
                <h4 className="text-sm font-semibold text-foreground">Send to Customer</h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  Deliver the final files link directly through the customer's preferred channel.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                {props.order.customer.whatsapp && (
                  <a
                    href={`https://wa.me/${props.order.customer.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum ${props.order.customer.fullName}! Your Milaava invitation order (${props.order.id}) is ready.${props.finalFilesUrl.trim() ? ` Download link: ${props.finalFilesUrl.trim()}` : ""}`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100/70"
                  >
                    <span>Send via WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {props.order.customer.email && (
                  <a
                    href={`mailto:${props.order.customer.email}?subject=${encodeURIComponent(
                      `Your Milaava Invitation is Ready (${props.order.id})`,
                    )}&body=${encodeURIComponent(
                      `Assalam-o-Alaikum ${props.order.customer.fullName},\n\nYour invitation order (${props.order.id}) is ready for delivery.${props.finalFilesUrl.trim() ? `\n\nDownload your final files here:\n${props.finalFilesUrl.trim()}` : ""}\n\nThank you for choosing Milaava!`,
                    )}`}
                    className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-3.5 py-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/70"
                  >
                    <span>Send via Email</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {!props.order.customer.whatsapp && !props.order.customer.email && (
                  <p className="text-xs text-muted-foreground">No contact channels available.</p>
                )}
              </div>
            </div>
          </div>

          {props.message && (
            <p
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              role="status"
            >
              {props.message}
            </p>
          )}
        </div>
      )}
    </PanelCard>
  );
}
