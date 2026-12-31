import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  MessageCircle,
  PackageCheck,
  PenLine,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import {
  getOrderStatus,
  getRevisionLimit,
  getRevisionsUsed,
  readOrder,
  updateOrder,
  type CheckoutOrder,
  type OrderStatus,
} from "@/data/orders";

const STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  "Pending Payment": "Payment has not been confirmed",
  "Payment Verification": "Admin is checking the payment",
  Paid: "Payment confirmed and order accepted",
  Designing: "Designer is preparing the invitation",
  "Preview Ready": "A customized preview is available",
  "Awaiting Customer Approval": "Customer approval is needed",
  "Revision Requested": "Customer-requested changes are being handled",
  Approved: "The final design has been approved",
  "Ready for Delivery": "Final files are ready",
  Completed: "Digital files delivered or printed order fulfilled",
  Cancelled: "The order was cancelled",
  Refunded: "The payment was refunded",
};

const ORDER_PROGRESS: OrderStatus[] = [
  "Pending Payment",
  "Payment Verification",
  "Paid",
  "Designing",
  "Preview Ready",
  "Awaiting Customer Approval",
  "Revision Requested",
  "Approved",
  "Ready for Delivery",
  "Completed",
];

import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/track-order")({
  head: () =>
    createPageHead({
      title: "Track Your Order",
      path: "/track-order",
      noindex: true,
    }),
  component: TrackOrderPage,
});

function TrackOrderPage() {
  const [code, setCode] = useState("");
  const [searched, setSearched] = useState(false);
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [orderLoaded, setOrderLoaded] = useState(false);
  const [revisionMessage, setRevisionMessage] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");

  function approveDesign() {
    if (!order) return;
    const updated = updateOrder(order.id, { status: "Approved" });
    if (updated) {
      setOrder(updated);
      setApprovalMessage("Design approved. The studio can now prepare your final files.");
    }
  }

  function requestRevision() {
    if (!order || !revisionMessage.trim()) return;
    const revisionsUsed = getRevisionsUsed(order);
    const revisionLimit = getRevisionLimit(order);
    if (revisionsUsed >= revisionLimit) return;

    const nextRevision = revisionsUsed + 1;
    const updated = updateOrder(order.id, {
      status: "Revision Requested",
      revisionsUsed: nextRevision,
      revisionRequests: [
        ...(order.revisionRequests ?? []),
        {
          number: nextRevision,
          message: revisionMessage.trim(),
          requestedAt: new Date().toISOString(),
        },
      ],
    });
    if (updated) {
      setOrder(updated);
      setRevisionMessage("");
      setApprovalMessage("Revision request sent to the designer.");
    }
  }

  return (
    <StoreLayout>
      <section className="page-width simple-page track-page">
        <p className="page-kicker">ORDER STATUS</p>
        <h1>Track your order</h1>
        <p>Enter the order number from your confirmation or the phone number used at checkout.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setOrder(readOrder(code.trim()));
            setSearched(true);
            setOrderLoaded(true);
          }}
        >
          <label>
            Order number or phone number
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="MIM-1024 or 03XX..."
              required
            />
          </label>
          <button className="primary-button" type="submit">
            <Search /> Track Order
          </button>
        </form>
        {searched &&
          orderLoaded &&
          (order ? (
            (() => {
              const format =
                order.format ?? order.items.find((item) => item.format)?.format ?? "Digital";
              const status = getOrderStatus(order);
              const activeIndex = ORDER_PROGRESS.indexOf(status);
              const terminalStatus = status === "Cancelled" || status === "Refunded";
              if (terminalStatus) {
                return (
                  <div className="order-tracking-details">
                    <div className="tracking-result">
                      <PackageCheck />
                      <div>
                        <strong>Order {status === "Cancelled" ? "Declined" : "Refunded"}</strong>
                        <p>
                          {order.id} · This order has been{" "}
                          {status === "Cancelled" ? "declined by the admin" : "refunded"} and
                          cannot be tracked. Please contact support on WhatsApp if you need help.
                        </p>
                      </div>
                    </div>
                    <div style={{ marginTop: "1rem" }}>
                      <a
                        className="primary-button"
                        href={`https://wa.me/923457837766?text=${encodeURIComponent(
                          `Assalam-o-Alaikum, my order ${order.id} was ${status === "Cancelled" ? "declined" : "refunded"}. Please assist me.`,
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Contact Support on WhatsApp
                      </a>
                    </div>
                  </div>
                );
              }
              const revisionsUsed = getRevisionsUsed(order);
              const revisionLimit = getRevisionLimit(order);
              const canRequestRevision = revisionsUsed < revisionLimit;
              return (
                <div className="order-tracking-details">
                  <div className="tracking-result">
                    <PackageCheck />
                    <div>
                      <strong>
                        {format} order · {status}
                      </strong>
                      <p>
                        {order.id} · {STATUS_DESCRIPTIONS[status]}
                      </p>
                    </div>
                  </div>
                  {order.trackingNumber &&
                    !["Pending Payment", "Payment Verification", "Cancelled"].includes(
                      status,
                    ) && (
                      <div className="tracking-number">
                        <Truck />
                        <div>
                          <span>Tracking ID</span>
                          <strong>{order.trackingNumber}</strong>
                        </div>
                      </div>
                    )}
                  {order.preview && (
                    <div className="design-approval">
                      <div className="design-approval-heading">
                        <div>
                          <p className="page-kicker">
                            DESIGN PREVIEW · VERSION {order.preview.version}
                          </p>
                          <h2>Review your customized card</h2>
                        </div>
                        <span>
                          <ShieldCheck /> Watermarked preview
                        </span>
                      </div>
                      <div className="preview-frame">
                        <img
                          src={order.preview.url}
                          alt={`Watermarked preview version ${order.preview.version}`}
                        />
                        <span className="preview-watermark">MILAAVA · PREVIEW</span>
                      </div>
                      {order.notificationSentAt && (
                        <p className="approval-notice">
                          <CheckCircle2 /> The studio notified you about this preview.
                        </p>
                      )}
                      {status === "Awaiting Customer Approval" && (
                        <div className="approval-actions">
                          <button className="primary-button" type="button" onClick={approveDesign}>
                            <CheckCircle2 /> Approve design
                          </button>
                          <div className="revision-form">
                            <label>
                              Revision request
                              <textarea
                                value={revisionMessage}
                                onChange={(event) => setRevisionMessage(event.target.value)}
                                placeholder="Describe the changes you would like..."
                                disabled={!canRequestRevision}
                              />
                            </label>
                            <span>
                              {revisionsUsed} of {revisionLimit} revisions used
                            </span>
                            <button
                              className="outline-button"
                              type="button"
                              onClick={requestRevision}
                              disabled={!canRequestRevision || !revisionMessage.trim()}
                            >
                              <PenLine /> Request revision
                            </button>
                          </div>
                        </div>
                      )}
                      {approvalMessage && (
                        <p className="approval-message" role="status">
                          {approvalMessage}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="delivery-timeline" aria-label={`${format} delivery timeline`}>
                    {terminalStatus ? (
                      <div className="delivery-stage active">
                        <i>
                          <CheckCircle2 />
                        </i>
                        <div>
                          <strong>{status}</strong>
                          <p>{STATUS_DESCRIPTIONS[status]}</p>
                        </div>
                      </div>
                    ) : (
                      ORDER_PROGRESS.map((stage, index) => (
                        <div
                          className={`delivery-stage${index === activeIndex ? " active" : index < activeIndex ? " done" : ""}`}
                          key={stage}
                        >
                          <i>{index <= activeIndex ? <CheckCircle2 /> : index + 1}</i>
                          <div>
                            <strong>{stage}</strong>
                            <p>{STATUS_DESCRIPTIONS[stage]}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {order.finalFilesUrl && (
                    <div className="delivery-assets">
                      <Download />
                      <div>
                        <strong>Final files are ready</strong>
                        <p>Your approved design has been prepared for final delivery.</p>
                      </div>
                      <a
                        className="primary-button"
                        href={order.finalFilesUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Download /> Download
                      </a>
                    </div>
                  )}
                  {format === "Digital" ? (
                    <div className="delivery-assets">
                      <Download />
                      <div>
                        <strong>Digital delivery</strong>
                        <p>
                          High-resolution JPG, PDF when included, and animated invitation when
                          included.
                        </p>
                      </div>
                      <a
                        className="outline-button"
                        href={`https://wa.me/${order.customer.whatsapp.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle /> WhatsApp
                      </a>
                    </div>
                  ) : (
                    <div className="delivery-assets">
                      <Truck />
                      <div>
                        <strong>Printed delivery</strong>
                        <p>
                          Production, packaging, courier dispatch and delivery confirmation are
                          managed here.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="tracking-result">
              <AlertCircle />
              <div>
                <strong>Order not found</strong>
                <p>
                  We couldn't find that order in this browser. Check the order ID and try again.
                </p>
              </div>
            </div>
          ))}
      </section>
    </StoreLayout>
  );
}
