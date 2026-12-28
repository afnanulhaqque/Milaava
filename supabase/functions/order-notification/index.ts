import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

interface OrderRecord {
  id: string;
  created_at?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  customer_whatsapp?: string;
  payment_method?: string;
  payment_status?: string;
  transaction_reference?: string | null;
  format?: string | null;
  status?: string;
  total?: number;
  items?: Array<{
    name?: string;
    title?: string;
    quantity?: number;
    price?: number;
  }>;
  event?: {
    title?: string;
    name?: string;
    date?: string;
    venue?: string;
  } | null;
}

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  schema: string;
  record: OrderRecord;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatItemsHtml(items: OrderRecord["items"]): string {
  if (!Array.isArray(items) || items.length === 0) {
    return "<li>No items listed</li>";
  }

  return items
    .map((item) => {
      const label = escapeHtml(item.name || item.title || "Item");
      const qty = item.quantity ?? 1;
      const price =
        typeof item.price === "number" ? ` — PKR ${item.price.toLocaleString()}` : "";
      return `<li>${label} &times; ${qty}${price}</li>`;
    })
    .join("");
}

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Optional shared-secret verification for the Database Webhook header
  const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
  if (webhookSecret) {
    const incomingSecret = req.headers.get("x-webhook-secret");
    if (incomingSecret !== webhookSecret) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const notifyEmail = Deno.env.get("ORDER_NOTIFY_EMAIL");
  const fromEmail =
    Deno.env.get("RESEND_FROM_EMAIL") ?? "Milaava Orders <onboarding@resend.dev>";

  if (!resendApiKey || !notifyEmail) {
    console.error("Missing RESEND_API_KEY or ORDER_NOTIFY_EMAIL environment variable");
    return new Response(
      JSON.stringify({
        error: "Server misconfigured: missing RESEND_API_KEY or ORDER_NOTIFY_EMAIL",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let payload: WebhookPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (payload.type !== "INSERT" || !payload.record) {
    return new Response(JSON.stringify({ skipped: true, reason: "Not an INSERT event" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const order = payload.record;
  const orderId = escapeHtml(order.id);
  const customerName = escapeHtml(order.customer_name || "N/A");
  const customerEmail = escapeHtml(order.customer_email || "N/A");
  const customerPhone = escapeHtml(order.customer_phone || "N/A");
  const customerWhatsapp = escapeHtml(order.customer_whatsapp || "N/A");
  const paymentMethod = escapeHtml(order.payment_method || "N/A");
  const paymentStatus = escapeHtml(order.payment_status || "pending");
  const transactionRef = escapeHtml(order.transaction_reference || "N/A");
  const format = escapeHtml(order.format || "N/A");
  const status = escapeHtml(order.status || "Pending Payment");
  const total =
    typeof order.total === "number" ? `PKR ${order.total.toLocaleString()}` : "PKR 0";

  const eventSection = order.event
    ? `
      <h3>Event Details</h3>
      <p>
        <strong>Event:</strong> ${escapeHtml(order.event.title || order.event.name || "N/A")}<br/>
        <strong>Date:</strong> ${escapeHtml(order.event.date || "N/A")}<br/>
        <strong>Venue:</strong> ${escapeHtml(order.event.venue || "N/A")}
      </p>
    `
    : "";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
      <h2 style="color: #111827; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
        New Order Received — #${orderId}
      </h2>
      <p>A new order has been placed on <strong>Milaava</strong>.</p>

      <h3>Order Summary</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 4px 0;"><strong>Order ID:</strong></td><td>${orderId}</td></tr>
        <tr><td style="padding: 4px 0;"><strong>Status:</strong></td><td>${status}</td></tr>
        <tr><td style="padding: 4px 0;"><strong>Format:</strong></td><td>${format}</td></tr>
        <tr><td style="padding: 4px 0;"><strong>Total:</strong></td><td><strong>${total}</strong></td></tr>
        <tr><td style="padding: 4px 0;"><strong>Payment Method:</strong></td><td>${paymentMethod}</td></tr>
        <tr><td style="padding: 4px 0;"><strong>Payment Status:</strong></td><td>${paymentStatus}</td></tr>
        <tr><td style="padding: 4px 0;"><strong>Transaction Ref:</strong></td><td>${transactionRef}</td></tr>
      </table>

      <h3>Customer Details</h3>
      <p style="font-size: 14px;">
        <strong>Name:</strong> ${customerName}<br/>
        <strong>Email:</strong> ${customerEmail}<br/>
        <strong>Phone:</strong> ${customerPhone}<br/>
        <strong>WhatsApp:</strong> ${customerWhatsapp}
      </p>

      ${eventSection}

      <h3>Items</h3>
      <ul style="font-size: 14px;">
        ${formatItemsHtml(order.items)}
      </ul>
    </div>
  `;

  const recipients = notifyEmail
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: recipients,
      subject: `New Milaava Order #${order.id} — ${total}`,
      html,
    }),
  });

  const resendBody = await resendResponse.text();
  if (!resendResponse.ok) {
    console.error("Resend API error:", resendResponse.status, resendBody);
    return new Response(
      JSON.stringify({ error: "Failed to send email via Resend", details: resendBody }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(resendBody, {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
