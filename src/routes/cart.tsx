import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/Storefront";
import { products } from "@/data/products";
import { readList, writeList } from "@/data/store";
import { getPackagePrice } from "@/data/order-options";
import { SalePrice } from "@/components/SaleBanner";
import { getDiscountedPrice, useSaleSettings } from "@/data/sale";
import { useAccount } from "@/lib/account";

export const Route = createFileRoute("/cart")({ component: CartPage });

function CartPage() {
  const { account, loading } = useAccount();
  const sale = useSaleSettings();
  const [ids, setIds] = useState(() => readList("mim-cart"));
  const isCustomer = Boolean(account && (!account.role || account.role === "customer"));

  if (loading) {
    return (
      <StoreLayout>
        <section className="page-width simple-page">
          <p className="page-kicker">YOUR SELECTION</p>
          <h1>Shopping Cart</h1>
          <div className="empty-state">
            <p>Loading your cart...</p>
          </div>
        </section>
      </StoreLayout>
    );
  }

  if (!isCustomer) {
    return (
      <StoreLayout>
        <section className="page-width simple-page">
          <p className="page-kicker">CUSTOMER ACCESS REQUIRED</p>
          <h1>Shopping Cart</h1>
          <div className="empty-state">
            <h2>
              {account
                ? "Customer account required"
                : "Please log in to use the shopping cart"}
            </h2>
            <p>
              {account
                ? "The shopping cart is only available when signed in as a customer."
                : "Sign in as a customer to view your cart and proceed to checkout."}
            </p>
            <Link to={account ? "/shop" : "/login"} className="primary-button">
              {account ? "Explore the gallery" : "Log in as customer"}
            </Link>
          </div>
        </section>
      </StoreLayout>
    );
  }
  const items = products.filter((p) => ids.includes(p.id));
  const selection = (() => {
    try {
      return JSON.parse(localStorage.getItem("mim-cart-selection") ?? "{}") as Record<
        string,
        { format: "Digital" | "Printed"; packageName: string }
      >;
    } catch {
      return {};
    }
  })();
  const total = items.reduce((sum, item) => {
    const choice = selection[item.id];
    const itemTotal =
      item.price +
      getPackagePrice(choice?.packageName) +
      (choice?.format === "Printed" ? 1800 : 0);
    return sum + getDiscountedPrice(itemTotal, sale);
  }, 0);
  function remove(id: string) {
    const next = ids.filter((item) => item !== id);
    setIds(next);
    writeList("mim-cart", next);
  }
  return (
    <StoreLayout>
      <section className="page-width simple-page">
        <p className="page-kicker">YOUR SELECTION</p>
        <h1>Shopping Cart</h1>
        {items.length ? (
          <div className="cart-layout">
            <div>
              {items.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div
                    className="cart-thumb"
                    style={{
                      background: `linear-gradient(145deg, ${item.palette}, ${item.accent})`,
                    }}
                  />
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.category} · Customisation service</p>
                  </div>
                  <SalePrice price={item.price} />
                  <button type="button" onClick={() => remove(item.id)} aria-label="Remove">
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>
            <aside className="cart-summary">
              <h2>Order summary</h2>
              <div>
                <span>Subtotal</span>
                <strong>PKR {total.toLocaleString()}</strong>
              </div>
              <Link to="/checkout" className="primary-button">
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        ) : (
          <div className="empty-state">
            <h2>Your cart is empty</h2>
            <Link to="/shop" className="primary-button">
              Explore the gallery
            </Link>
          </div>
        )}
      </section>
    </StoreLayout>
  );
}
