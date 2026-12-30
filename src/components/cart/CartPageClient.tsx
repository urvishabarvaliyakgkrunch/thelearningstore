// src/components/cart/CartPageClient.tsx
"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { addCoupon, loadCart, setQuantity } from "@/store/cartStore";
import type { CheckoutCountry } from "@/types/checkout";
import CartTable, { type QtyEdits } from "./CartTable";
import CartTotals from "./CartTotals";
import EmptyCart from "./EmptyCart";
import { CART_FORM, COLLATERALS, COUPON, COUPON_BTN, COUPON_INPUT, NEXT_TEXT, NEXT_TITLE, UPDATE } from "./cartStyles";
import GiftVoucher from "./GiftVoucher";

export default function CartPageClient({ countries = [] }: { countries?: CheckoutCountry[] }) {
  const { cart, ready, busy, error } = useCart();
  const [code, setCode] = useState("");
  const [couponOk, setCouponOk] = useState(false);
  const [hadVoucher, setHadVoucher] = useState(false); // gift voucher was on the cart when the coupon was applied (WP plugin warns about it)
  const [fromCoupon, setFromCoupon] = useState(false); // coupon error shows next to the button (like WP), not at the top
  useEffect(() => {
    if (fromCoupon && !busy && !error) { setCouponOk(true); setFromCoupon(false); }
  }, [fromCoupon, busy, error]);

  // quantities typed but not saved yet (cart item key -> text); the Update button is enabled only when one differs
  const [edits, setEdits] = useState<QtyEdits>({});
  const changed = cart.items.filter((i) => {
    const q = edits[i.key];
    return q !== undefined && q.trim() !== "" && Number.isFinite(Number(q)) && Number(q) !== i.quantity;
  });
  const update = async () => {
    if (busy || changed.length === 0) return;
    const todo = changed.map((i) => [i.key, Math.max(0, Math.floor(Number(edits[i.key])))] as const);
    setEdits({});
    for (const [key, qty] of todo) await setQuantity(key, qty);
  };

  if (!ready) return <p role="status" aria-label="Loading cart">Loading your cart…</p>;
  if (cart.items.length === 0 && error) return <div className="woocommerce-error" role="alert">{error} <button type="button" className="button" onClick={() => loadCart(true)}>Try again</button></div>;
  if (cart.items.length === 0) return <EmptyCart />;

  return (
    <>
      {error && !fromCoupon && <div className="woocommerce-error" role="alert">{error}</div>}
      <form className={`woocommerce-cart-form ${CART_FORM}`} onSubmit={(e) => e.preventDefault()}>
        <CartTable items={cart.items} edits={edits} onEdit={(key, value) => setEdits((e) => ({ ...e, [key]: value }))} onUpdate={update} />
        <button type="button" name="update_cart" className={`button ${UPDATE}`} aria-label="Update cart" disabled={busy || changed.length === 0} aria-disabled={busy || changed.length === 0} onClick={update}>Update cart</button>
        <h2 className={NEXT_TITLE}>Would You Like Next</h2>
        <p className={NEXT_TEXT}>Choose if you have discount total</p>
        <div>
          <div className="actions">
            <div className={`coupon ${COUPON}`}>
              <label htmlFor="coupon_code" className="screen-reader-text">Coupon:</label>
              <input type="text" className={`input-text ${COUPON_INPUT}`} id="coupon_code" value={code} placeholder="DISCOUNTCODE" onChange={(e) => { setCode(e.target.value); setFromCoupon(false); setCouponOk(false); }} />
              <button type="button" className={`button ${COUPON_BTN}`} disabled={busy} onClick={() => { if (!code.trim()) return; setCouponOk(false); setHadVoucher(!!cart.voucher); setFromCoupon(true); addCoupon(code.trim()); }}>Apply coupon</button>
              {fromCoupon && error && <span className="kg-coupon-error" role="alert">{error}</span>}
              {couponOk && cart.coupons.length > 0 && <span className="kg-coupon-error" role="status">{hadVoucher ? "This gift voucher cannot be used together with other coupons. " : ""}Coupon code applied successfully.</span>}
            </div>
          </div>
        </div>
      </form>
      <GiftVoucher />
      <div className={`cart-collaterals ${COLLATERALS}`}><CartTotals cart={cart} busy={busy} countries={countries} /></div>
    </>
  );
}
