// src/components/cart/CartPageClient.tsx
"use client";

import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { addCoupon, dropCoupon } from "@/store/cartStore";
import CartTable from "./CartTable";
import CartTotals from "./CartTotals";
import EmptyCart from "./EmptyCart";

export default function CartPageClient() {
  const { cart, ready, busy, error } = useCart();
  const [code, setCode] = useState("");

  if (!ready) return <p role="status" aria-label="Loading cart">Loading your cart…</p>;
  if (cart.items.length === 0) return <EmptyCart />;

  return (
    <>
      {error && <div className="woocommerce-error" role="alert">{error}</div>}
      <form className="woocommerce-cart-form" onSubmit={(e) => e.preventDefault()}>
        <CartTable items={cart.items} />
        <h2>Would You Like Next</h2>
        <p>Choose if you have discount total</p>
        <div>
          <div className="actions">
            <div className="coupon">
              <label htmlFor="coupon_code" className="screen-reader-text">Coupon:</label>
              <input type="text" className="input-text" id="coupon_code" value={code} placeholder="DISCOUNTCODE" onChange={(e) => setCode(e.target.value)} />
              <button type="button" className="button" disabled={busy || !code.trim()} onClick={() => { addCoupon(code.trim()); setCode(""); }}>Apply coupon</button>
            </div>
            {cart.coupons.map((c) => (
              <button key={c.code} type="button" className="button" onClick={() => dropCoupon(c.code)}>Remove {c.code} ×</button>
            ))}
          </div>
        </div>
      </form>
      <div className="cart-collaterals"><CartTotals cart={cart} /></div>
    </>
  );
}
