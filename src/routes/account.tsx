import { createFileRoute, Link } from "@tanstack/react-router";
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
import { useState, type FormEvent, type ReactNode } from "react";
import { StoreLayout } from "@/components/Storefront";
import { readList } from "@/data/store";
import { getOrderStatus, readOrder } from "@/data/orders";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account | Moments In Motion" }] }),
  component: AccountPage,
});

export function AccountPage({ initialSection = "Overview" }: { initialSection?: string }) {
  const [activeSection, setActiveSection] = useState(initialSection);
  const [profileSaved, setProfileSaved] = useState(false);
  const account =
    typeof window === "undefined"
      ? null
      : (() => {
          try {
            return JSON.parse(localStorage.getItem("mim-account") ?? "null") as {
              name?: string;
              email?: string;
            } | null;
          } catch {
            return null;
          }
        })();
  const wishlistCount = readList("mim-wishlist").length;
  const latestOrder = readOrder();

  const sections = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "My Orders", icon: ShoppingBag },
    { label: "Active Orders", icon: PackageSearch },
    { label: "Pending Approval", icon: Clock3 },
    { label: "Completed Orders", icon: CheckCircle2 },
    { label: "My Downloads", icon: Download },
    { label: "Wishlist", icon: Heart },
    { label: "My Profile", icon: UserRound },
    { label: "Support", icon: LifeBuoy },
  ];

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextAccount = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
    };
    localStorage.setItem("mim-account", JSON.stringify(nextAccount));
    setProfileSaved(true);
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
            <nav className="dashboard-nav" aria-label="Customer dashboard">
              {sections.map(({ label, icon: Icon }) => (
                <button
                  type="button"
                  key={label}
                  className={activeSection === label ? "active" : ""}
                  onClick={() => setActiveSection(label)}
                >
                  <Icon />
                  <span>{label}</span>
                  {label === "Wishlist" && wishlistCount > 0 && <b>{wishlistCount}</b>}
                </button>
              ))}
            </nav>
            <Link to="/login" className="dashboard-login">
              Login / Sign up
            </Link>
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
                  <button type="button" onClick={() => setActiveSection("My Orders")}>
                    <span>
                      <ShoppingBag />
                    </span>
                    <div>
                      <strong>1</strong>
                      <p>My Orders</p>
                    </div>
                  </button>
                  <button type="button" onClick={() => setActiveSection("Active Orders")}>
                    <span>
                      <PackageSearch />
                    </span>
                    <div>
                      <strong>1</strong>
                      <p>Active Orders</p>
                    </div>
                  </button>
                  <button type="button" onClick={() => setActiveSection("Pending Approval")}>
                    <span>
                      <Clock3 />
                    </span>
                    <div>
                      <strong>1</strong>
                      <p>Pending Approval</p>
                    </div>
                  </button>
                  <button type="button" onClick={() => setActiveSection("Wishlist")}>
                    <span>
                      <Heart />
                    </span>
                    <div>
                      <strong>{wishlistCount}</strong>
                      <p>Wishlist</p>
                    </div>
                  </button>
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
              <OrderSection title="My Orders" emptyText="All purchased invitations appear here." />
            )}
            {activeSection === "Active Orders" && (
              <OrderSection
                title="Active Orders"
                emptyText="Orders currently being designed appear here."
              />
            )}
            {activeSection === "Pending Approval" && (
              <OrderSection
                title="Pending Approval"
                emptyText="Previews waiting for your approval appear here."
              />
            )}
            {activeSection === "Completed Orders" && (
              <OrderSection
                title="Completed Orders"
                emptyText="Finished orders will appear here."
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
                <div className="dashboard-empty">
                  <Heart />
                  <h3>
                    {wishlistCount
                      ? `${wishlistCount} saved design${wishlistCount === 1 ? "" : "s"}`
                      : "No saved designs yet"}
                  </h3>
                  <p>
                    {wishlistCount
                      ? "Open your saved designs to review or purchase them."
                      : "Save invitations you love for later."}
                  </p>
                  <Link to="/wishlist" className="primary-button">
                    {wishlistCount ? "View wishlist" : "Explore designs"}
                  </Link>
                </div>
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
                    <input name="phone" type="tel" placeholder="03XX XXX XXXX" />
                  </label>
                  <button type="submit" className="primary-button">
                    Save changes
                  </button>
                  {profileSaved && (
                    <p className="profile-success" role="status">
                      Your profile has been updated.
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
                  <a href="mailto:hello@momentsinmotion.pk">
                    <Mail />
                    <div>
                      <strong>Email us</strong>
                      <p>hello@momentsinmotion.pk</p>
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

function OrderSection({ title, emptyText }: { title: string; emptyText: string }) {
  const showCurrentOrder =
    title === "My Orders" || title === "Active Orders" || title === "Pending Approval";
  const latestOrder = readOrder();
  const status = latestOrder ? getOrderStatus(latestOrder) : "Pending Payment";
  return (
    <DashboardPanel
      title={title}
      kicker={title === "My Orders" ? "ALL PURCHASED INVITATIONS" : "ORDER STATUS"}
    >
      {showCurrentOrder ? (
        <div className="dashboard-order-card compact">
          <div className="dashboard-order-head">
            <div>
              <p>Invitation suite</p>
              <h3>MIM-1024</h3>
            </div>
            <span className="status-pill">
              <span />
              {title === "Pending Approval" ? "Awaiting Customer Approval" : status}
            </span>
          </div>
          <div className="order-card-meta">
            <span>Placed 12 Dec 2026</span>
            <strong>PKR 4,500</strong>
          </div>
          <Link to="/orders" className="outline-button">
            Track order
          </Link>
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
