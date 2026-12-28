import { createFileRoute } from "@tanstack/react-router";
import { PackageCheck, Search } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { getOrderStatus, readOrder } from "@/data/orders";

export const Route = createFileRoute("/orders")({ component: OrdersPage });

function OrdersPage() {
  const [code, setCode] = useState("");
  const [searched, setSearched] = useState(false);
  const order = readOrder(code.trim());
  const status = order ? getOrderStatus(order) : null;
  return (
    <StoreLayout>
      <section className="page-width simple-page track-page">
        <p className="page-kicker">ORDER STATUS</p>
        <h1>Track your order</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearched(true);
          }}
        >
          <label>
            Order number or phone number
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="MIM-1024 or 03XX..."
              required
            />
          </label>
          <button className="primary-button" type="submit">
            <Search /> Track Order
          </button>
        </form>
        {searched && (
          <div className="tracking-result">
            <PackageCheck />
            <div>
              <strong>{status ?? "Order not found"}</strong>
              <p>
                {order
                  ? `Order ${order.id} · Latest status`
                  : "Check the order number or phone number and try again."}
              </p>
            </div>
          </div>
        )}
      </section>
    </StoreLayout>
  );
}
