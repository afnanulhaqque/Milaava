import { supabase } from "@/lib/supabase";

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

export type PremiumOrderTimelineItem = {
  time: string;
  title: string;
  subtitle: string;
};

export type PremiumOrderDetails = {
  cardTitle: string;
  badgeLabel: string;
  price: number;
  tagline: string;
  partner1Name: string;
  partner2Name: string;
  partner1Parents: string;
  partner2Parents: string;
  occasionHeading: string;
  invitationCopy: string;
  eventDateTime: string;
  venueName: string;
  address: string;
  contactPhone: string;
  dressCode: string;
  countdownColor: string;
  buttonColor: string;
  goldAccentColor: string;
  timeline: PremiumOrderTimelineItem[];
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
  premiumDetails?: PremiumOrderDetails;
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
  transactionReference?: string;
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
const ordersListKey = "mim-orders";

type OrderRow = {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_whatsapp: string;
  payment_method: PaymentMethod;
  payment_status: "pending" | "verified";
  transaction_reference?: string | null;
  format?: OrderFormat | null;
  status?: OrderStatus | null;
  total: number;
  items: CheckoutOrder["items"];
  event?: CheckoutOrder["event"] | null;
  additional_services?: string[] | null;
  revision_limit?: number | null;
  revisions_used?: number | null;
  revision_requests?: RevisionRequest[] | null;
  preview?: DesignPreview | null;
  notification_sent_at?: string | null;
  final_files_url?: string | null;
  final_files_ready_at?: string | null;
  tracking_number?: string | null;
};

function orderToRow(order: CheckoutOrder): Record<string, unknown> {
  return {
    id: order.id,
    created_at: order.createdAt,
    customer_name: order.customer.fullName,
    customer_email: order.customer.email,
    customer_phone: order.customer.phone,
    customer_whatsapp: order.customer.whatsapp,
    payment_method: order.paymentMethod,
    payment_status: order.paymentStatus,
    transaction_reference: order.transactionReference ?? null,
    format: order.format ?? null,
    status: order.status ?? "Pending Payment",
    total: order.total,
    items: order.items,
    event: order.event ?? null,
    additional_services: order.additionalServices ?? [],
    revision_limit: order.revisionLimit ?? null,
    revisions_used: order.revisionsUsed ?? 0,
    revision_requests: order.revisionRequests ?? [],
    preview: order.preview ?? null,
    notification_sent_at: order.notificationSentAt ?? null,
    final_files_url: order.finalFilesUrl ?? null,
    final_files_ready_at: order.finalFilesReadyAt ?? null,
    tracking_number: order.trackingNumber ?? null,
  };
}

function rowToOrder(row: OrderRow): CheckoutOrder {
  return {
    id: row.id,
    createdAt: row.created_at,
    customer: {
      fullName: row.customer_name,
      email: row.customer_email,
      phone: row.customer_phone,
      whatsapp: row.customer_whatsapp,
    },
    ...(row.event ? { event: row.event } : {}),
    additionalServices: row.additional_services ?? [],
    paymentMethod: row.payment_method,
    items: row.items ?? [],
    total: Number(row.total ?? 0),
    paymentStatus: row.payment_status,
    ...(row.transaction_reference ? { transactionReference: row.transaction_reference } : {}),
    ...(row.format ? { format: row.format } : {}),
    status: row.status ?? "Pending Payment",
    ...(typeof row.revision_limit === "number" ? { revisionLimit: row.revision_limit } : {}),
    revisionsUsed: row.revisions_used ?? 0,
    revisionRequests: row.revision_requests ?? [],
    ...(row.preview ? { preview: row.preview } : {}),
    ...(row.notification_sent_at ? { notificationSentAt: row.notification_sent_at } : {}),
    ...(row.final_files_url ? { finalFilesUrl: row.final_files_url } : {}),
    ...(row.final_files_ready_at ? { finalFilesReadyAt: row.final_files_ready_at } : {}),
    ...(row.tracking_number ? { trackingNumber: row.tracking_number } : {}),
  };
}

function upsertLocalOrdersList(order: CheckoutOrder): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(ordersListKey);
    const list: CheckoutOrder[] = raw ? JSON.parse(raw) : [];
    const index = list.findIndex((item) => item.id === order.id);
    if (index >= 0) {
      list[index] = order;
    } else {
      list.unshift(order);
    }
    window.localStorage.setItem(ordersListKey, JSON.stringify(list));
  } catch {
    // Ignore storage quota / parse errors
  }
}

export function createOrderId(): string {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `MIM-${Date.now().toString(36).toUpperCase()}-${suffix}`;
}

export function saveOrder(order: CheckoutOrder): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(latestOrderKey, JSON.stringify(order));
    upsertLocalOrdersList(order);
  }
}

export async function saveOrderRemote(order: CheckoutOrder): Promise<CheckoutOrder> {
  if (!Number.isFinite(order.total) || order.total < 0) {
    throw new Error("Order total must be a non-negative amount.");
  }

  saveOrder(order);
  if (!supabase) return order;

  const { data, error } = await supabase
    .from("orders")
    .insert(orderToRow(order))
    .select("*")
    .single();

  if (error) {
    console.error("Failed to save order to Supabase:", error);
    return order;
  }

  const saved = rowToOrder(data as OrderRow);
  saveOrder(saved);
  return saved;
}

export function updateOrder(orderId: string, update: Partial<CheckoutOrder>): CheckoutOrder | null {
  if (typeof window === "undefined") return null;

  const order = readOrder(orderId);
  if (!order) return null;

  const updatedOrder = { ...order, ...update };
  saveOrder(updatedOrder);
  return updatedOrder;
}

export async function updateOrderRemote(
  orderId: string,
  update: Partial<CheckoutOrder>,
): Promise<CheckoutOrder | null> {
  const localUpdated = updateOrder(orderId, update);
  if (!supabase) return localUpdated;

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (update.status !== undefined) patch["status"] = update.status;
  if (update.paymentStatus !== undefined) patch["payment_status"] = update.paymentStatus;
  if (update.transactionReference !== undefined) patch["transaction_reference"] = update.transactionReference;
  if (update.preview !== undefined) patch["preview"] = update.preview;
  if (update.notificationSentAt !== undefined) patch["notification_sent_at"] = update.notificationSentAt;
  if (update.finalFilesUrl !== undefined) patch["final_files_url"] = update.finalFilesUrl;
  if (update.finalFilesReadyAt !== undefined) patch["final_files_ready_at"] = update.finalFilesReadyAt;
  if (update.revisionRequests !== undefined) patch["revision_requests"] = update.revisionRequests;
  if (update.revisionsUsed !== undefined) patch["revisions_used"] = update.revisionsUsed;
  if (update.trackingNumber !== undefined) patch["tracking_number"] = update.trackingNumber;

  const { data, error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", orderId)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Failed to update order in Supabase:", error);
    return localUpdated;
  }

  if (data) {
    const saved = rowToOrder(data as OrderRow);
    saveOrder(saved);
    return saved;
  }

  return localUpdated;
}

export async function fetchOrderRemote(
  orderIdOrPhone: string,
  contact?: string,
): Promise<CheckoutOrder | null> {
  const query = orderIdOrPhone.trim();
  if (!query) return readOrder();

  if (supabase) {
    // Prefer the safe SECURITY DEFINER RPC when order ID + contact are provided
    if (contact && contact.trim()) {
      const { data: rpcData, error: rpcError } = await supabase.rpc("track_order", {
        p_order_id: query,
        p_contact: contact.trim(),
      });
      if (!rpcError && Array.isArray(rpcData) && rpcData[0]) {
        const row = rpcData[0] as Partial<OrderRow> & { id: string; created_at: string };
        return rowToOrder({
          id: row.id,
          created_at: row.created_at,
          customer_name: "",
          customer_email: "",
          customer_phone: "",
          customer_whatsapp: "",
          payment_method: "bank-transfer",
          payment_status: row.payment_status ?? "pending",
          format: row.format ?? null,
          status: row.status ?? "Pending Payment",
          total: Number(row.total ?? 0),
          items: [],
          preview: row.preview ?? null,
          final_files_url: row.final_files_url ?? null,
          final_files_ready_at: row.final_files_ready_at ?? null,
          tracking_number: row.tracking_number ?? null,
        });
      }
    }

    // Authenticated owner/admin lookup by exact ID only (no raw .or() interpolation)
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", query)
      .maybeSingle();

    if (!error && data) {
      return rowToOrder(data as OrderRow);
    }
  }

  return readOrder(query);
}

export async function listOrdersRemote(): Promise<CheckoutOrder[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      return data.map((row) => rowToOrder(row as OrderRow));
    }
    if (error) {
      console.error("Failed to list orders from Supabase:", error);
    }
  }

  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ordersListKey);
    const list: CheckoutOrder[] = raw ? JSON.parse(raw) : [];
    if (list.length > 0) return list;
  } catch {
    // Ignore parse errors
  }

  const latest = readOrder();
  return latest ? [latest] : [];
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
