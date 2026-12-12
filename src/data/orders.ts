export type PaymentMethod = "bank-transfer" | "easypaisa" | "jazzcash";
export type OrderFormat = "Digital" | "Printed";
export type OrderStatus =
  | "Pending Payment"
  | "Payment Verification"
  | "Paid"
  | "Designing"
  | "Preview Ready"
  | "Awaiting Customer Approval"
  | "Revision Requested"
  | "Approved"
  | "Ready for Delivery"
  | "Completed"
  | "Cancelled"
  | "Refunded";

export const ORDER_STATUSES: OrderStatus[] = [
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
  "Cancelled",
  "Refunded",
];

export type FulfillmentStatus =
  "received" | "payment-confirmed" | "designing" | "approved" | "delivered";

export type DesignPreview = {
  url: string;
  version: number;
  uploadedAt: string;
};

export type RevisionRequest = {
  number: number;
  message: string;
  requestedAt: string;
};

export type CheckoutOrder = {
  id: string;
  createdAt: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    whatsapp: string;
  };
  event?: {
    names: string;
    eventType: string;
    date: string;
    venue: string;
  };
  additionalServices?: string[];
  paymentMethod: PaymentMethod;
  items: Array<{
    id: string;
    name: string;
    price: number;
    format?: OrderFormat;
    packageName?: string;
  }>;
  total: number;
  paymentStatus: "pending" | "verified";
  format?: OrderFormat;
  status?: OrderStatus;
  revisionLimit?: number;
  revisionsUsed?: number;
  revisionRequests?: RevisionRequest[];
  preview?: DesignPreview;
  notificationSentAt?: string;
  finalFilesUrl?: string;
  finalFilesReadyAt?: string;
  /** @deprecated Legacy field retained for locally saved orders. */
  fulfillmentStatus?: FulfillmentStatus;
  trackingNumber?: string;
};

const latestOrderKey = "mim-latest-order";

export function createOrderId(): string {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `MIM-${Date.now().toString(36).toUpperCase()}-${suffix}`;
}

export function saveOrder(order: CheckoutOrder): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(latestOrderKey, JSON.stringify(order));
  }
}

export function updateOrder(orderId: string, update: Partial<CheckoutOrder>): CheckoutOrder | null {
  if (typeof window === "undefined") return null;

  const order = readOrder(orderId);
  if (!order) return null;

  const updatedOrder = { ...order, ...update };
  saveOrder(updatedOrder);
  return updatedOrder;
}

export function getRevisionLimit(order: CheckoutOrder): number {
  if (typeof order.revisionLimit === "number") return order.revisionLimit;

  const packageName = order.items.find((item) => item.packageName)?.packageName;
  if (packageName === "Basic") return 1;
  if (packageName === "Luxury") return 3;
  return 2;
}

export function getRevisionsUsed(order: CheckoutOrder): number {
  return order.revisionsUsed ?? order.revisionRequests?.length ?? 0;
}

export function getOrderStatus(order: CheckoutOrder): OrderStatus {
  if (order.status) return order.status;

  switch (order.fulfillmentStatus) {
    case "designing":
      return "Designing";
    case "approved":
      return "Approved";
    case "delivered":
      return "Completed";
    case "payment-confirmed":
      return "Paid";
    default:
      return "Pending Payment";
  }
}

export function readOrder(orderId?: string): CheckoutOrder | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(latestOrderKey);
    if (!stored) return null;

    const order: CheckoutOrder = JSON.parse(stored);
    return !orderId ||
      order.id === orderId ||
      order.customer.phone === orderId ||
      order.customer.whatsapp === orderId
      ? order
      : null;
  } catch {
    return null;
  }
}
