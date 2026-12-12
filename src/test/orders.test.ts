import { beforeEach, describe, expect, it } from "vitest";

import {
  getOrderStatus,
  getRevisionLimit,
  readOrder,
  saveOrder,
  updateOrder,
  type CheckoutOrder,
} from "@/data/orders";

const order: CheckoutOrder = {
  id: "MIM-ORDER-123",
  createdAt: "2026-12-12T00:00:00.000Z",
  customer: {
    fullName: "Ayesha Khan",
    email: "ayesha@example.com",
    phone: "+923001234567",
    whatsapp: "+923001234567",
  },
  paymentMethod: "easypaisa",
  items: [{ id: "noor-nikkah", name: "Noor Nikkah", price: 2999 }],
  total: 2999,
  paymentStatus: "pending",
};

describe("checkout order storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves the order for confirmation and finds it by ID or customer phone", () => {
    saveOrder(order);

    expect(readOrder()).toEqual(order);
    expect(readOrder(order.id)).toEqual(order);
    expect(readOrder(order.customer.phone)).toEqual(order);
    expect(readOrder("MIM-UNKNOWN")).toBeNull();
  });

  it("provides the canonical status and migrates legacy fulfillment values", () => {
    const statusOrder: CheckoutOrder = { ...order, status: "Awaiting Customer Approval" };
    expect(getOrderStatus(statusOrder)).toBe("Awaiting Customer Approval");
    expect(getOrderStatus({ ...order, fulfillmentStatus: "designing" })).toBe("Designing");
    expect(getOrderStatus({ ...order, fulfillmentStatus: "delivered" })).toBe("Completed");
  });

  it("updates a persisted order and derives the purchased package revision limit", () => {
    const packagedOrder: CheckoutOrder = {
      ...order,
      items: [{ ...order.items[0], packageName: "Luxury" }],
      revisionLimit: 3,
    };
    saveOrder(packagedOrder);

    expect(getRevisionLimit(packagedOrder)).toBe(3);
    expect(
      updateOrder(packagedOrder.id, {
        status: "Awaiting Customer Approval",
        preview: {
          url: "https://example.com/preview.jpg",
          version: 1,
          uploadedAt: "2026-12-12T01:00:00.000Z",
        },
      }),
    ).toMatchObject({
      status: "Awaiting Customer Approval",
      preview: { version: 1 },
    });
    expect(readOrder(packagedOrder.id)?.preview?.version).toBe(1);
  });
});
