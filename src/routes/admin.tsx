import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  BarChart3,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  FolderTree,
  LayoutDashboard,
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
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { StoreLayout } from "@/components/Storefront";
import { eventPackages } from "@/data/event-packages";
import {
  getRevisionLimit,
  getRevisionsUsed,
  readOrder,
  updateOrder,
  type CheckoutOrder,
  type OrderStatus,
} from "@/data/orders";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { clearFallbackAccount, useAccount } from "@/lib/account";
import { getSupabaseClient, supabase } from "@/lib/supabase";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { AdminCardEditor } from "@/components/AdminCardEditor";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard" }] }),
  component: AdminPage,
});

export function AdminPage({ initialModule = "Dashboard" }: { initialModule?: string }) {
  const navigate = useNavigate();
  const { account, loading: accountLoading } = useAccount();
  const [activeModule, setActiveModule] = useState(initialModule);
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [finalFilesUrl, setFinalFilesUrl] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const syncOrder = () => {
      const storedOrder = readOrder();
      setOrder(storedOrder);
      setPreviewUrl((prev) => prev || storedOrder?.preview?.url || "");
      setFinalFilesUrl((prev) => prev || storedOrder?.finalFilesUrl || "");
    };
    syncOrder();
    window.addEventListener("storage", syncOrder);
    window.addEventListener("focus", syncOrder);
    document.addEventListener("visibilitychange", syncOrder);
    const interval = window.setInterval(syncOrder, 2000);
    return () => {
      window.removeEventListener("storage", syncOrder);
      window.removeEventListener("focus", syncOrder);
      document.removeEventListener("visibilitychange", syncOrder);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!accountLoading && !account) {
      void navigate({ to: "/login" });
    }
  }, [account, accountLoading, navigate]);

  if (accountLoading) {
    return (
      <StoreLayout>
        <section className="page-width" aria-busy="true">
          <p>Checking administrator access...</p>
        </section>
      </StoreLayout>
    );
  }

  if (!account) return null;
  if (account.role !== "admin") {
    return (
      <StoreLayout>
        <section className="page-width event-not-found">
          <p className="page-kicker">ACCESS RESTRICTED</p>
          <h1>Administrator access required</h1>
          <p>Your account does not have permission to manage the Milaava workspace.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/admin/login" className="primary-button">Admin login</Link>
            <Link to="/account" className="outline-button">Go to my account</Link>
          </div>
        </section>
      </StoreLayout>
    );
  }

  function saveOrderUpdate(update: Partial<CheckoutOrder>) {
    if (!order) return;
    const updated = updateOrder(order.id, update);
    if (updated) setOrder(updated);
  }

  function changeStatus(status: OrderStatus) {
    saveOrderUpdate({
      status,
      ...(status === "Paid" ? { paymentStatus: "verified" as const } : {}),
    });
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
    { label: "Reports", icon: BarChart3 },
  ];

  return (
    <StoreLayout>
      <section className="admin-page page-width">
        <aside>
          <div className="admin-brand">
            <div>M</div>
            <span>
              <strong>Milaava</strong>
              <small>Studio Admin</small>
            </span>
          </div>
          <nav aria-label="Admin modules">
            {modules.map(({ label, icon: Icon }) => (
              <button
                type="button"
                key={label}
                className={activeModule === label ? "active" : ""}
                onClick={() => setActiveModule(label)}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
            <Link to="/admin/premium-invites">
              <Star />
              <span>Premium Cards</span>
            </Link>
          </nav>
          <div className="mt-4 space-y-2 border-t pt-3">
            <button type="button" className="dashboard-login w-full" onClick={() => void logout()}>
              Sign out
            </button>
          </div>
        </aside>
        <div className="admin-content">
          <header className="admin-topbar">
            <div>
              <p className="page-kicker">ADMIN / {activeModule.toUpperCase()}</p>
              <h1>{activeModule}</h1>
            </div>
            <div className="admin-top-actions">
              <label className="admin-search">
                <Search />
                <input placeholder="Search..." />
              </label>
              <button type="button" className="admin-icon-button" aria-label="Notifications">
                <Bell />
                <span />
              </button>
              <div className="admin-avatar" title={account.name || account.email}>
                {adminInitials}
              </div>
            </div>
          </header>

          {activeModule === "Dashboard" && (
            <DashboardModule
              order={order}
              revisionsUsed={revisionsUsed}
              revisionLimit={revisionLimit}
            />
          )}
          {activeModule === "Categories" && <CategoriesModule />}
          {activeModule === "Products" && <AdminCardEditor />}
          {activeModule === "Orders" && (
            <OrdersModule
              order={order}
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
            />
          )}
          {activeModule === "Customers" && <CustomersModule />}
          {activeModule === "Payments" && (
            <PaymentsModule order={order} changeStatus={changeStatus} />
          )}
          {activeModule === "Design Management" && (
            <>
              <CustomizationModule order={order} />
              <div className="mt-8">
                <AdminCardEditor />
              </div>
              <DesignReviewsModule
                order={order}
                previewUrl={previewUrl}
                setPreviewUrl={setPreviewUrl}
                uploadPreview={uploadPreview}
                publishPreview={publishPreview}
              />
            </>
          )}
          {activeModule === "Revisions" && <RevisionsModule order={order} />}
          {activeModule === "Deliveries" && (
            <DeliveryModule
              order={order}
              finalFilesUrl={finalFilesUrl}
              setFinalFilesUrl={setFinalFilesUrl}
              prepareFinalFiles={prepareFinalFiles}
              message={message}
            />
          )}
          {activeModule === "Reports" && <ReportsModule />}
        </div>
      </section>
    </StoreLayout>
  );
}

function DashboardModule({
  order,
  revisionsUsed,
  revisionLimit,
}: {
  order: CheckoutOrder | null;
  revisionsUsed: number;
  revisionLimit: number;
}) {
  const stats = [
    ["Revenue", "PKR 84,500", "+12.5%", BarChart3],
    ["Orders", "24", "+8.2%", ShoppingBag],
    ["Customers", "18", "+4.1%", Users],
    ["Pending", "6", "Needs attention", MessageSquareText],
  ] as const;
  return (
    <>
      <div className="admin-stats">
        {stats.map(([label, value, note, Icon]) => (
          <div key={label}>
            <span className="admin-stat-icon">
              <Icon />
            </span>
            <span>{label}</span>
            <strong>{value}</strong>
            <small className={note.startsWith("+") ? "positive" : ""}>{note}</small>
          </div>
        ))}
      </div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel revenue-panel">
          <PanelHeading title="Revenue overview" action="This month" />
          <div className="revenue-total">
            <strong>PKR 84,500</strong>
            <span>+12.5% from last month</span>
          </div>
          <div className="chart-bars" aria-label="Monthly revenue chart">
            {[42, 58, 46, 72, 64, 88, 76, 94, 68, 82, 91, 100].map((height, index) => (
              <div key={index}>
                <span style={{ height: `${height}%` }} />
              </div>
            ))}
          </div>
          <div className="chart-labels">
            <span>Jan</span>
            <span>Mar</span>
            <span>May</span>
            <span>Jul</span>
            <span>Sep</span>
            <span>Nov</span>
          </div>
        </section>
        <section className="admin-panel status-panel">
          <PanelHeading title="Order status" action="View all" />
          <StatusRow label="Designing" value={5} color="gold" />
          <StatusRow label="Awaiting approval" value={3} color="rose" />
          <StatusRow label="Ready for delivery" value={4} color="green" />
          <StatusRow label="Completed" value={12} color="blue" />
        </section>
      </div>
      <section className="admin-panel recent-panel">
        <PanelHeading title="Recent orders" action="View all" />
        {order ? (
          <div className="admin-recent-order">
            <div className="order-avatar">{order.customer.fullName.slice(0, 1)}</div>
            <div>
              <strong>{order.customer.fullName}</strong>
              <span>{order.id}</span>
            </div>
            <div>
              <strong>{order.items.map((item) => item.name).join(", ")}</strong>
              <span>{order.items[0]?.packageName ?? "Premium"} package</span>
            </div>
            <div>
              <strong>PKR {order.total.toLocaleString()}</strong>
              <span>
                {revisionsUsed}/{revisionLimit} revisions
              </span>
            </div>
            <span className="status">{order.status ?? "Pending Payment"}</span>
            <button type="button" className="admin-icon-button">
              <MoreHorizontal />
            </button>
          </div>
        ) : (
          <div className="admin-empty">
            <Package />
            <p>No recent order yet. Checkout orders will appear here.</p>
          </div>
        )}
      </section>
    </>
  );
}

function PanelHeading({ title, action }: { title: string; action: string }) {
  return (
    <div className="panel-heading">
      <h2>{title}</h2>
      <button type="button">{action}</button>
    </div>
  );
}

function StatusRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="status-row">
      <span className={`status-dot ${color}`} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CategoriesModule() {
  const categories = ["Wedding", "Mehndi", "Nikkah", "Birthday", "Engagement", "Walima"];
  return (
    <section className="admin-panel">
      <PanelHeading title="Product categories" action="Add category" />
      <div className="category-grid">
        {categories.map((category, index) => (
          <article key={category}>
            <div className={`category-thumbnail category-${index % 3}`}>
              <FolderTree />
            </div>
            <div>
              <strong>{category}</strong>
              <span>{[8, 5, 4, 3, 6, 4][index]} designs</span>
            </div>
            <button
              type="button"
              className="admin-icon-button"
              aria-label={`More options for ${category}`}
            >
              <MoreHorizontal />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function CardDesignsModule() {
  return (
    <section className="admin-panel">
      <div className="panel-toolbar">
        <PanelHeading title="Card design library" action="Upload design" />
        <button type="button" className="primary-button">
          <Plus /> Add design
        </button>
      </div>
      <div className="design-grid">
        {["Royal Mehndi", "Noor Nikkah", "Gulnaar Wedding", "Blush Birthday"].map((name, index) => (
          <article key={name}>
            <div className={`design-preview design-preview-${index}`}>
              <Palette />
              <span>Preview</span>
            </div>
            <div className="design-card-info">
              <div>
                <strong>{name}</strong>
                <span>PKR {[3499, 2999, 3999, 2499][index]}</span>
              </div>
              <button type="button" className="admin-icon-button">
                <MoreHorizontal />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function PackagesModule() {
  return (
    <section className="package-admin-grid">
      {eventPackages.map((item) => (
        <article className="admin-panel" key={item.slug}>
          <div className="package-admin-icon">
            <Package />
          </div>
          <h2>{item.name}</h2>
          <strong className="package-price">PKR {item.price.toLocaleString("en-IN")}</strong>
          <p>Up to {item.guestLimit.toLocaleString("en-IN")} guests</p>
          <p>Active for {item.activeDays} days</p>
          <button type="button" className="outline-button">
            Edit package
          </button>
        </article>
      ))}
    </section>
  );
}

function OrdersModule(props: {
  order: CheckoutOrder | null;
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
}) {
  const { order } = props;
  return (
    <section className="admin-panel">
      <PanelHeading title="Order management" action="Export" />
      {!order ? (
        <div className="admin-empty">
          <Package />
          <p>No recent order is available. Create an order from checkout to begin production.</p>
        </div>
      ) : (
        <div className="production-order">
          <div className="production-order-heading">
            <div>
              <span>ORDER {order.id}</span>
              <h3>{order.customer.fullName}</h3>
              <p>{order.items.map((item) => item.name).join(", ")}</p>
            </div>
            <span className="status">{order.status ?? "Pending Payment"}</span>
          </div>
          <div className="production-meta">
            <span>
              <b>Package</b>
              {order.items[0]?.packageName ?? "Premium"}
            </span>
            <span>
              <b>Revisions</b>
              {props.revisionsUsed} / {props.revisionLimit} used
            </span>
            <span>
              <b>Customer</b>
              {order.customer.whatsapp}
            </span>
            <span>
              <b>Event</b>
              {order.event?.names ?? "Not provided"}
            </span>
          </div>
          {order.revisionRequests?.length ? (
            <div className="revision-history">
              <h4>Revision requests</h4>
              {order.revisionRequests.map((request) => (
                <p key={request.number}>
                  <b>Revision {request.number}</b> {request.message}
                </p>
              ))}
            </div>
          ) : null}
          <div className="production-actions">
            <button
              className="outline-button"
              type="button"
              onClick={() => props.changeStatus("Paid")}
              disabled={order.paymentStatus === "verified" || order.status === "Paid" || order.status === "Completed"}
            >
              <CheckCircle2 /> Confirm payment
            </button>
            <button
              className="outline-button"
              type="button"
              onClick={() => props.changeStatus("Designing")}
              disabled={order.status !== "Paid" && order.status !== "Revision Requested"}
            >
              <Palette /> Start / continue design
            </button>
          </div>
          <div className="production-form">
            <h4>Watermarked preview</h4>
            <p>
              Upload a preview or paste a secure preview URL. The customer-facing view adds a
              watermark overlay.
            </p>
            <label>
              Preview image
              <input type="file" accept="image/*" onChange={props.uploadPreview} />
            </label>
            <label>
              Preview URL
              <input
                value={props.previewUrl}
                onChange={(event) => props.setPreviewUrl(event.target.value)}
                placeholder="https://..."
              />
            </label>
            <button
              className="primary-button"
              type="button"
              onClick={props.publishPreview}
              disabled={!props.previewUrl.trim()}
            >
              <Upload /> Upload preview & notify
            </button>
            {order.preview && (
              <button className="outline-button" type="button" onClick={props.notifyCustomer}>
                <Bell /> Resend notification
              </button>
            )}
          </div>
          {order.status === "Approved" && (
            <div className="production-form">
              <h4>Final files</h4>
              <p>Prepare the approved artwork and add the final delivery URL.</p>
              <label>
                Final files URL
                <input
                  value={props.finalFilesUrl}
                  onChange={(event) => props.setFinalFilesUrl(event.target.value)}
                  placeholder="https://..."
                />
              </label>
              <button
                className="primary-button"
                type="button"
                onClick={props.prepareFinalFiles}
                disabled={!props.finalFilesUrl.trim()}
              >
                <Package /> Mark final files ready
              </button>
            </div>
          )}
          {props.message && (
            <p className="production-message" role="status">
              {props.message}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function CustomersModule() {
  const customers = [
    ["Ayesha Khan", "ayesha@example.com", "+92 300 1234567", "3"],
    ["Hamza Ali", "hamza@example.com", "+92 321 9876543", "2"],
    ["Sara Ahmed", "sara@example.com", "+92 333 5551212", "1"],
  ];
  return (
    <DataTable
      title="Customer management"
      action="Add customer"
      headers={["Customer", "Email", "Phone", "Orders", ""]}
      rows={customers}
    />
  );
}

function PaymentsModule({
  order,
  changeStatus,
}: {
  order: CheckoutOrder | null;
  changeStatus: (status: OrderStatus) => void;
}) {
  return (
    <section className="admin-panel">
      <PanelHeading title="Payment verification" action="Export" />
      {order ? (
        <div className="payment-row">
          <div>
            <strong>{order.customer.fullName}</strong>
            <span>
              {order.paymentMethod} · {order.id}
            </span>
          </div>
          <strong>PKR {order.total.toLocaleString()}</strong>
          <span className="status">
            {order.paymentStatus === "verified" ? "Verified" : "Pending"}
          </span>
          <button
            type="button"
            className="primary-button"
            onClick={() => changeStatus("Paid")}
            disabled={order.paymentStatus === "verified"}
          >
            <Check /> Verify payment
          </button>
        </div>
      ) : (
        <div className="admin-empty">
          <CreditCard />
          <p>No transactions available for verification.</p>
        </div>
      )}
    </section>
  );
}

function CustomizationModule({ order }: { order: CheckoutOrder | null }) {
  return (
    <section className="admin-panel">
      <PanelHeading title="Submitted customization" action="Export" />
      {order?.event ? (
        <div className="customization-details">
          <Detail label="Names" value={order.event.names} />
          <Detail label="Event type" value={order.event.eventType} />
          <Detail label="Date" value={order.event.date} />
          <Detail label="Venue" value={order.event.venue} />
        </div>
      ) : (
        <div className="admin-empty">
          <SlidersHorizontal />
          <p>No submitted customization details yet.</p>
        </div>
      )}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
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
    <section className="admin-panel">
      <PanelHeading title="Design review uploads" action="View history" />
      <div className="production-form">
        <h4>Upload customer preview</h4>
        <p>Add a preview image or URL for customer approval.</p>
        <label>
          Preview image
          <input type="file" accept="image/*" onChange={props.uploadPreview} />
        </label>
        <label>
          Preview URL
          <input
            value={props.previewUrl}
            onChange={(event) => props.setPreviewUrl(event.target.value)}
            placeholder="https://..."
          />
        </label>
        <button
          className="primary-button"
          type="button"
          onClick={props.publishPreview}
          disabled={!props.previewUrl.trim()}
        >
          <Upload /> Publish preview
        </button>
      </div>
    </section>
  );
}

function RevisionsModule({ order }: { order: CheckoutOrder | null }) {
  return (
    <section className="admin-panel">
      <PanelHeading title="Revision requests" action="Revision limits" />
      {order?.revisionRequests?.length ? (
        order.revisionRequests.map((request) => (
          <div className="revision-request" key={request.number}>
            <div>
              <strong>Revision {request.number}</strong>
              <span>{request.requestedAt}</span>
            </div>
            <p>{request.message}</p>
            <button type="button" className="outline-button">
              Mark resolved
            </button>
          </div>
        ))
      ) : (
        <div className="admin-empty">
          <MessageSquareText />
          <p>No revision requests are currently pending.</p>
        </div>
      )}
    </section>
  );
}

function DeliveryModule(props: {
  order: CheckoutOrder | null;
  finalFilesUrl: string;
  setFinalFilesUrl: (value: string) => void;
  prepareFinalFiles: () => void;
  message: string;
}) {
  return (
    <section className="admin-panel">
      <PanelHeading title="Final file delivery" action="Delivery log" />
      <div className="production-form">
        <h4>Send final artwork</h4>
        <p>Attach the approved final files and mark the order ready for delivery.</p>
        <label>
          Final files URL
          <input
            value={props.finalFilesUrl}
            onChange={(event) => props.setFinalFilesUrl(event.target.value)}
            placeholder="https://..."
            disabled={!props.order}
          />
        </label>
        <button
          className="primary-button"
          type="button"
          onClick={props.prepareFinalFiles}
          disabled={!props.order || !props.finalFilesUrl.trim()}
        >
          <Send /> Send final files
        </button>
        {props.order && (
          <div className="flex flex-wrap gap-2 pt-2">
            {props.order.customer.whatsapp && (
              <a
                href={`https://wa.me/${props.order.customer.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum ${props.order.customer.fullName}! Your Milaava invitation order (${props.order.id}) is ready.${props.finalFilesUrl.trim() ? ` Download link: ${props.finalFilesUrl.trim()}` : ""}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="outline-button"
              >
                Send on WhatsApp
              </a>
            )}
            {props.order.customer.email && (
              <a
                href={`mailto:${props.order.customer.email}?subject=${encodeURIComponent(
                  `Your Milaava Invitation is Ready (${props.order.id})`,
                )}&body=${encodeURIComponent(
                  `Assalam-o-Alaikum ${props.order.customer.fullName},\n\nYour invitation order (${props.order.id}) is ready for delivery.${props.finalFilesUrl.trim() ? `\n\nDownload your final files here:\n${props.finalFilesUrl.trim()}` : ""}\n\nThank you for choosing Milaava!`,
                )}`}
                className="outline-button"
              >
                Send via Email
              </a>
            )}
          </div>
        )}
        {props.message && (
          <p className="production-message" role="status">
            {props.message}
          </p>
        )}
      </div>
    </section>
  );
}

function DataTable({
  title,
  action,
  headers,
  rows,
}: {
  title: string;
  action: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <section className="admin-panel">
      <PanelHeading title={title} action={action} />
      <div className="admin-table">
        <table>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cellIndex === 0 ? <strong>{cell}</strong> : cell}</td>
                ))}
                <td>
                  <button type="button" className="admin-icon-button">
                    <MoreHorizontal />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CouponsModule() {
  const coupons = [
    ["WELCOME10", "10%", "31 Dec 2026", "Active"],
    ["MEHNDI15", "15%", "30 Sep 2026", "Active"],
    ["SUMMER20", "20%", "30 Jun 2026", "Expired"],
  ];
  return (
    <DataTable
      title="Discount coupons"
      action="Create coupon"
      headers={["Code", "Discount", "Expiry", "Status"]}
      rows={coupons}
    />
  );
}

function ReviewsModule() {
  const reviews = [
    ["Ayesha K.", "Royal Mehndi Garden", "Excellent quality and fast delivery.", "5.0"],
    ["Hamza A.", "Noor Nikkah", "Beautiful design and very easy to customize.", "4.8"],
    ["Sara A.", "Gulnaar Wedding", "The team handled our revisions perfectly.", "5.0"],
  ];
  return (
    <section className="admin-panel">
      <PanelHeading title="Customer reviews" action="Moderate" />
      <div className="review-list">
        {reviews.map(([customer, product, text, rating]) => (
          <article key={customer}>
            <div className="review-avatar">{customer.slice(0, 1)}</div>
            <div>
              <strong>{customer}</strong>
              <span>{product}</span>
              <p>{text}</p>
            </div>
            <div className="review-rating">
              <Star /> {rating}
            </div>
            <button type="button" className="admin-icon-button">
              <MoreHorizontal />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function ReportsModule() {
  return <AnalyticsDashboard />;
}

function SettingsModule() {
  return (
    <section className="admin-panel settings-panel">
      <PanelHeading title="Website settings" action="Save changes" />
      <div className="settings-grid">
        <label>
          Store name
          <input defaultValue="Milaava" />
        </label>
        <label>
          Support email
          <input type="email" defaultValue="hello@milaava.pk" />
        </label>
        <label>
          WhatsApp number
          <input defaultValue="+92 300 1234567" />
        </label>
        <label>
          Currency
          <select defaultValue="PKR">
            <option>PKR</option>
            <option>USD</option>
          </select>
        </label>
        <label className="settings-wide">
          Store announcement
          <input defaultValue="Free digital delivery on orders above PKR 5,000" />
        </label>
      </div>
      <button type="button" className="primary-button">
        Save settings
      </button>
    </section>
  );
}
