// src/components/cart/CheckoutClient.tsx
"use client";

import { useCart } from "@/hooks/useCart";
import { BillingFields, NotesField } from "./CheckoutFields";
import CheckoutReview from "./CheckoutReview";
import EmptyCart from "./EmptyCart";

// Checkout UI. Placing the order (Store API checkout + payment) is a separate step, so the button is off.
export default function CheckoutClient() {
  const { cart, ready } = useCart();
  if (!ready) return <p role="status" aria-label="Loading checkout">Loading checkout…</p>;
  if (cart.items.length === 0) return <EmptyCart />;
  return (
    <form name="checkout" className="checkout woocommerce-checkout" aria-label="Checkout" onSubmit={(e) => e.preventDefault()}>
      <div className="col2-set" id="customer_details">
        <div className="col-1"><BillingFields /></div>
        <div className="col-2"><NotesField /></div>
      </div>
      <h3 id="order_review_heading">Your order</h3>
      <CheckoutReview cart={cart} />
    </form>
  );
}
