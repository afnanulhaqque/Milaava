import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  CheckCircle2,
  Clock3,
  Download,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  MessageCircle,
  PackageCheck,
  PackageSearch,
  PencilLine,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { StoreLayout } from "@/components/Storefront";
import { readList, writeList } from "@/data/store";
import { products } from "@/data/products";
import {
  getOrderStatus,
  getRevisionLimit,
  getRevisionsUsed,
  readOrder,
  updateOrder,
  type CheckoutOrder,
} from "@/data/orders";
import {
  clearFallbackAccount,
  useAccount,
  writeFallbackAccount,
  type AccountProfile,
} from "@/lib/account";
import { getSupabaseClient, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account | Milaava" }] }),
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

  if (loading || !account || account.role === "admin") return null;
  return <_LegacyAccountPage initialSection={initialSection} />;
}

function _LegacyAccountPage({ initialSection = "Overview" }: { initialSection?: string }) {
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const { account, loading, refresh } = useAccount();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const activeSection =
    pathname.startsWith("/account/orders")
      ? "My Orders"
      : pathname.startsWith("/account/active-orders")
        ? "Active Orders"
        : pathname.startsWith("/account/pending-approvals")
          ? "Pending Approval"
          : pathname.startsWith("/account/completed-orders")
            ? "Completed Orders"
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
  const [latestOrder, setLatestOrder] = useState<CheckoutOrder | null>(() => getCustomerOrder());

  useEffect(() => {
    const syncLiveState = () => {
      setLatestOrder(getCustomerOrder());
      setWishlistIds(readList("mim-wishlist"));
    };
    syncLiveState();
    window.addEventListener("storage", syncLiveState);
    window.addEventListener("focus", syncLiveState);
    document.addEventListener("visibilitychange", syncLiveState);
    const interval = window.setInterval(syncLiveState, 2000);
    return () => {
      window.removeEventListener("storage", syncLiveState);
      window.removeEventListener("focus", syncLiveState);
      document.removeEventListener("visibilitychange", syncLiveState);
      window.clearInterval(interval);
    };
  }, [account?.email]);
  const [revisionNote, setRevisionNote] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const wishlistItems = products.filter((item) => wishlistIds.includes(item.id));
  const wishlistCount = wishlistIds.length;
  const latestStatus = latestOrder ? getOrderStatus(latestOrder) : null;
  const isCompletedOrder = latestStatus === "Completed" || latestStatus === "Ready for Delivery";
  const isActiveOrder = Boolean(
    latestOrder && latestStatus && !["Completed", "Cancelled", "Refunded"].includes(latestStatus),
  );
  const isPendingApproval = latestStatus === "Awaiting Customer Approval" || latestStatus === "Preview Ready";
  const totalOrdersCount = latestOrder ? 1 : 0;
  const activeOrdersCount = isActiveOrder ? 1 : 0;
  const pendingApprovalCount = isPendingApproval ? 1 : 0;

  function removeFromWishlist(id: string) {
    const next = wishlistIds.filter((item) => item !== id);
    writeList("mim-wishlist", next);
    setWishlistIds(next);
  }

  function handleApproveDesign() {
    if (!latestOrder) return;
    const updated = updateOrder(latestOrder.id, { status: "Approved" });
    if (updated) {
      setLatestOrder(updated);
      setApprovalMessage("Design approved! Our studio will prepare your final files shortly.");
    }
  }

  function handleRequestRevision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!latestOrder || !revisionNote.trim()) return;
    const currentRequests = latestOrder.revisionRequests ?? [];
    const nextRequest = {
      number: currentRequests.length + 1,
      message: revisionNote.trim(),
      requestedAt: new Date().toISOString(),
    };
    const updated = updateOrder(latestOrder.id, {
      status: "Revision Requested",
      revisionRequests: [...currentRequests, nextRequest],
    });
    if (updated) {
      setLatestOrder(updated);
      setRevisionNote("");
      setApprovalMessage("Revision request sent to our designer.");
    }
  }
  const roleLabel =
    account?.role === "admin" || account?.platformRole === "platform_admin"
      ? "Admin Account"
      : account?.platformRole === "event_organizer"
        ? "Organizer Account"
        : account?.platformRole === "co_organizer"
          ? "Co-Organizer Account"
          : "Customer Account";

  useEffect(() => {
    if (!loading && !account) {
      void navigate({ to: "/login" });
    }
  }, [account, loading, navigate]);

  const sections: Array<{
    label: string;
    icon: typeof LayoutDashboard;
    to:
      | "/account"
      | "/account/orders"
      | "/account/active-orders"
      | "/account/pending-approvals"
      | "/account/completed-orders"
      | "/account/downloads"
      | "/account/wishlist"
      | "/account/profile"
      | "/account/support";
  }> = [
    { label: "Overview", icon: LayoutDashboard, to: "/account" },
    { label: "My Orders", icon: ShoppingBag, to: "/account/orders" },
    { label: "Active Orders", icon: PackageSearch, to: "/account/active-orders" },
    { label: "Pending Approval", icon: Clock3, to: "/account/pending-approvals" },
    { label: "Completed Orders", icon: CheckCircle2, to: "/account/completed-orders" },
    { label: "My Downloads", icon: Download, to: "/account/downloads" },
    { label: "Wishlist", icon: Heart, to: "/account/wishlist" },
    { label: "My Profile", icon: UserRound, to: "/account/profile" },
    { label: "Support", icon: LifeBuoy, to: "/account/support" },
  ];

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

  if (loading || !account) {
    return (
      <StoreLayout>
        <section className="page-width account-page" aria-busy="true">
          <p>Loading your account...</p>
        </section>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <section className="page-width account-page">
        <div className="account-heading">
          <div>
            <p className="page-kicker">CUSTOMER DASHBOARD</p>
            <h1>Welcome back, {account?.name?.split(" ")[0] || "Guest"}</h1>
          </div>
          <button type="button" className="account-notifications" aria-label="Notifications">
            <Bell />
            <span>2</span>
          </button>
        </div>

        <div className="customer-dashboard">
          <aside className="dashboard-sidebar">
            <div className="dashboard-profile">
              <div className="account-avatar">
                <UserRound />
              </div>
              <div>
                <strong>{account?.name || "Guest customer"}</strong>
                <span>{account?.email || "No account email"}</span>
              </div>
            </div>
            <div className="px-2 pb-2">
              <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium">
                {roleLabel}
              </span>
            </div>
            <nav className="dashboard-nav" aria-label="Customer dashboard">
              {sections.map(({ label, icon: Icon, to }) => (
                <Link key={label} to={to} className={activeSection === label ? "active" : ""}>
                  <Icon />
                  <span>{label}</span>
                  {label === "Wishlist" && wishlistCount > 0 && <b>{wishlistCount}</b>}
                </Link>
              ))}
            </nav>
            <button type="button" className="dashboard-login" onClick={() => void logout()}>
              Sign out
            </button>
            {logoutError && (
              <p className="dashboard-error" role="alert">
                {logoutError}
              </p>
            )}
          </aside>

          <div className="dashboard-content">
            {activeSection === "Overview" && (
              <>
                <div className="dashboard-title">
                  <div>
                    <p className="page-kicker">ACCOUNT SUMMARY</p>
                    <h2>Everything at a glance</h2>
                  </div>
                  <Link to="/shop" className="outline-button">
                    Browse designs
                  </Link>
                </div>
                <div className="dashboard-stats">
                  <Link to="/account/orders">
                    <span>
                      <ShoppingBag />
                    </span>
                    <div>
                      <strong>{totalOrdersCount}</strong>
                      <p>My Orders</p>
                    </div>
                  </Link>
                  <Link to="/account/active-orders">
                    <span>
                      <PackageSearch />
                    </span>
                    <div>
                      <strong>{activeOrdersCount}</strong>
                      <p>Active Orders</p>
                    </div>
                  </Link>
                  <Link to="/account/pending-approvals">
                    <span>
                      <Clock3 />
                    </span>
                    <div>
                      <strong>{pendingApprovalCount}</strong>
                      <p>Pending Approval</p>
                    </div>
                  </Link>
                  <Link to="/account/wishlist">
                    <span>
                      <Heart />
                    </span>
                    <div>
                      <strong>{wishlistCount}</strong>
                      <p>Wishlist</p>
                    </div>
                  </Link>
                </div>
                <div className="dashboard-order-card">
                  <div className="dashboard-order-head">
                    <div>
                      <p>Recent order</p>
                      <h3>MIM-1024</h3>
                    </div>
                    <span className="status-pill">
                      <span />
                      {latestOrder ? getOrderStatus(latestOrder) : "Pending Payment"}
                    </span>
                  </div>
                  <div className="order-progress" aria-label="Order progress">
                    <div className="progress-line">
                      <span />
                    </div>
                    <div className="progress-step done">
                      <i>
                        <CheckCircle2 />
                      </i>
                      <strong>Received</strong>
                    </div>
                    <div className="progress-step current">
                      <i>
                        <PencilLine />
                      </i>
                      <strong>Designing</strong>
                    </div>
                    <div className="progress-step">
                      <i>
                        <Clock3 />
                      </i>
                      <strong>Approval</strong>
                    </div>
                    <div className="progress-step">
                      <i>
                        <Download />
                      </i>
                      <strong>Complete</strong>
                    </div>
                  </div>
                  <Link to="/orders" className="outline-button">
                    View order details
                  </Link>
                </div>
              </>
            )}

            {activeSection === "My Orders" && (
              <OrderSection
                title="My Orders"
                order={latestOrder}
                emptyText="You have not placed any orders yet. All purchased invitations will appear here."
              />
            )}
            {activeSection === "Active Orders" && (
              <OrderSection
                title="Active Orders"
                order={isActiveOrder ? latestOrder : null}
                emptyText="No active orders right now. Orders currently being designed appear here."
              />
            )}
            {activeSection === "Pending Approval" && (
              <DashboardPanel title="Pending Approval" kicker="DESIGN PREVIEW & APPROVAL">
                {latestOrder && isPendingApproval ? (
                  <div className="dashboard-order-card compact space-y-4">
                    <div className="dashboard-order-head">
                      <div>
                        <p>{latestOrder.items.map((i) => i.name).join(", ") || "Invitation suite"}</p>
                        <h3>{latestOrder.id}</h3>
                      </div>
                      <span className="status-pill">
                        <span />
                        {latestStatus}
                      </span>
                    </div>
                    {latestOrder.preview?.url && (
                      <div className="overflow-hidden rounded-xl border p-2">
                        <img
                          src={latestOrder.preview.url}
                          alt={`Preview v${latestOrder.preview.version}`}
                          className="mx-auto max-h-80 rounded-lg object-contain"
                        />
                        <p className="mt-2 text-center text-xs opacity-70">
                          Preview v{latestOrder.preview.version} ·{" "}
                          {getRevisionsUsed(latestOrder)}/{getRevisionLimit(latestOrder)} revisions used
                        </p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        className="primary-button"
                        onClick={handleApproveDesign}
                      >
                        Approve Design
                      </button>
                      <Link to="/orders" className="outline-button">
                        View Full Details
                      </Link>
                    </div>
                    <form className="space-y-2 border-t pt-3" onSubmit={handleRequestRevision}>
                      <label className="block text-sm font-medium">
                        Need changes? Request a revision
                      </label>
                      <textarea
                        className="w-full rounded-lg border p-2.5 text-sm"
                        rows={3}
                        placeholder="Describe the changes you'd like (names, date, colors, wording)..."
                        value={revisionNote}
                        onChange={(e) => setRevisionNote(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="outline-button"
                        disabled={!revisionNote.trim()}
                      >
                        Submit Revision Request
                      </button>
                    </form>
                    {approvalMessage && (
                      <p className="profile-success" role="status">
                        {approvalMessage}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <Clock3 />
                    <h3>No previews waiting for your approval</h3>
                    <p>When our designer uploads your invitation preview, you can review and approve it here.</p>
                    <Link to="/account/orders" className="outline-button">
                      View my orders
                    </Link>
                  </div>
                )}
              </DashboardPanel>
            )}
            {activeSection === "Completed Orders" && (
              <OrderSection
                title="Completed Orders"
                order={isCompletedOrder ? latestOrder : null}
                emptyText="No completed orders yet. Finished orders will appear here."
              />
            )}

            {activeSection === "My Downloads" && (
              <DashboardPanel title="My Downloads" kicker="PURCHASED CARD FILES">
                {latestOrder?.format !== "Printed" ? (
                  <div className="download-delivery">
                    <div className="download-delivery-icon">
                      <Download />
                    </div>
                    <div>
                      <p className="page-kicker">DIGITAL DELIVERY</p>
                      <h3>
                        {latestOrder
                          ? (latestOrder.items[0]?.name ?? "Invitation card")
                          : "Your invitation files"}
                      </h3>
                      <p>
                        {latestOrder
                          ? "Final files will become available after payment verification and design approval."
                          : "Completed digital card files will appear here."}
                      </p>
                      <div className="download-actions">
                        {latestOrder && (
                          <a
                            className="outline-button"
                            href="/__l5e/assets-v1/ad8c711f-6585-4c70-9182-c95eb2f14de7/riwaayat-cover.png"
                            download
                          >
                            <Download /> Download preview
                          </a>
                        )}
                        <Link to="/shop" className="primary-button">
                          Browse designs
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <PackageCheck />
                    <h3>Printed order</h3>
                    <p>
                      Tracking, production and courier delivery are available from order details.
                    </p>
                    <Link to="/track-order" className="primary-button">
                      Track order
                    </Link>
                  </div>
                )}
              </DashboardPanel>
            )}

            {activeSection === "Wishlist" && (
              <DashboardPanel title="Wishlist" kicker="SAVED DESIGNS">
                {wishlistItems.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {wishlistItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border p-4"
                      >
                        <div>
                          <span className="text-xs uppercase tracking-wider opacity-60">
                            {item.category}
                          </span>
                          <h3 className="mt-1 font-semibold">{item.name}</h3>
                          <p className="mt-1 text-xs opacity-75">{item.description}</p>
                          <strong className="mt-2 block text-sm">
                            PKR {item.price.toLocaleString()}
                          </strong>
                        </div>
                        <div className="flex flex-wrap gap-2 border-t pt-3">
                          <Link
                            to="/product/$id"
                            params={{ id: item.id }}
                            className="primary-button text-xs"
                          >
                            View design
                          </Link>
                          <button
                            type="button"
                            className="outline-button text-xs"
                            onClick={() => removeFromWishlist(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <Heart />
                    <h3>No saved designs yet</h3>
                    <p>Save invitations you love for later.</p>
                    <Link to="/shop" className="primary-button">
                      Explore designs
                    </Link>
                  </div>
                )}
              </DashboardPanel>
            )}

            {activeSection === "My Profile" && (
              <DashboardPanel title="My Profile" kicker="PERSONAL INFORMATION">
                <form className="profile-form" onSubmit={saveProfile}>
                  <label>
                    Full name
                    <input name="name" defaultValue={account?.name || ""} required />
                  </label>
                  <label>
                    Email address
                    <input name="email" type="email" defaultValue={account?.email || ""} required />
                  </label>
                  <label>
                    Phone number
                    <input
                      name="phone"
                      type="tel"
                      defaultValue={account.phone || ""}
                      placeholder="03XX XXX XXXX"
                    />
                  </label>
                  <button type="submit" className="primary-button">
                    Save changes
                  </button>
                  {profileSaved && (
                    <p className="profile-success" role="status">
                      Your profile has been updated.
                    </p>
                  )}
                  {profileError && (
                    <p className="auth-message" role="alert">
                      {profileError}
                    </p>
                  )}
                </form>
              </DashboardPanel>
            )}

            {activeSection === "Support" && (
              <DashboardPanel title="Customer Support" kicker="CONTACT AND ORDER ASSISTANCE">
                <div className="support-options">
                  <a href="https://wa.me/923001234567" target="_blank" rel="noreferrer">
                    <MessageCircle />
                    <div>
                      <strong>WhatsApp support</strong>
                      <p>Mon-Sat, 10am-6pm</p>
                    </div>
                  </a>
                  <a href="mailto:hello@milaava.pk">
                    <Mail />
                    <div>
                      <strong>Email us</strong>
                      <p>hello@milaava.pk</p>
                    </div>
                  </a>
                  <Link to="/orders">
                    <PackageCheck />
                    <div>
                      <strong>Track an order</strong>
                      <p>Check progress by order number</p>
                    </div>
                  </Link>
                </div>
              </DashboardPanel>
            )}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}

function DashboardPanel({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: ReactNode;
}) {
  return (
    <div className="dashboard-panel">
      <div className="dashboard-title">
        <div>
          <p className="page-kicker">{kicker}</p>
          <h2>{title}</h2>
        </div>
      </div>
      {children}
    </div>
  );
}

function OrderSection({
  title,
  order,
  emptyText,
}: {
  title: string;
  order: CheckoutOrder | null;
  emptyText: string;
}) {
  const status = order ? getOrderStatus(order) : "Pending Payment";
  return (
    <DashboardPanel
      title={title}
      kicker={title === "My Orders" ? "ALL PURCHASED INVITATIONS" : "ORDER STATUS"}
    >
      {order ? (
        <div className="dashboard-order-card compact">
          <div className="dashboard-order-head">
            <div>
              <p>{order.items.map((item) => item.name).join(", ") || "Invitation suite"}</p>
              <h3>{order.id}</h3>
            </div>
            <span className="status-pill">
              <span />
              {status}
            </span>
          </div>
          <div className="order-card-meta">
            <span>
              Placed {new Date(order.createdAt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
              {" · "}
              {order.items[0]?.packageName ?? "Standard"}
            </span>
            <strong>PKR {order.total.toLocaleString()}</strong>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/orders" className="outline-button">
              Track order
            </Link>
            {order.finalFilesUrl && (
              <a
                href={order.finalFilesUrl}
                target="_blank"
                rel="noreferrer"
                className="primary-button"
              >
                <Download /> Download files
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="dashboard-empty">
          <PackageCheck />
          <h3>{emptyText}</h3>
          <Link to="/shop" className="primary-button">
            Shop invitations
          </Link>
        </div>
      )}
    </DashboardPanel>
  );
}
