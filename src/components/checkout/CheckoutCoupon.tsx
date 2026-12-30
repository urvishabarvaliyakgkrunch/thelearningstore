// src/components/checkout/CheckoutCoupon.tsx
"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { addCoupon } from "@/store/cartStore";
import { COUPON_BAR, COUPON_BTN, COUPON_FIRST, COUPON_INPUT, COUPON_LABEL, COUPON_LAST, INFO, SHOWCOUPON, TOGGLE } from "./checkoutStyles";

// "Have a coupon?" bar + code field (same markup as WooCommerce, always open like the WP page). Not a <form>, so no nesting.
export default function CheckoutCoupon() {
  const { cart, busy, error } = useCart();
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (sent && !busy) { setOk(!error); setSent(false); }
  }, [sent, busy, error]);

  const apply = () => {
    if (!code.trim() || busy) return;
    setOk(false);
    setSent(true);
    addCoupon(code.trim());
  };

  return (
    <>
      <div className={`woocommerce-form-coupon-toggle ${TOGGLE}`}>
        <div className={`woocommerce-info ${INFO}`}>Have a coupon? <a href="#coupon" className={`showcoupon ${SHOWCOUPON}`} onClick={(e) => e.preventDefault()}>Click here to enter your code</a></div>
      </div>
      <div className={`checkout_coupon woocommerce-form-coupon ${COUPON_BAR}`}>
        <p className={`form-row form-row-first ${COUPON_FIRST}`}>
          <label className={`screen-reader-text ${COUPON_LABEL}`} htmlFor="coupon_code">Coupon:</label>
          <input type="text" className={`input-text ${COUPON_INPUT}`} id="coupon_code" placeholder="Coupon code" value={code} onChange={(e) => { setCode(e.target.value); setOk(false); }} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), apply())} />
        </p>
        <p className={`form-row form-row-last ${COUPON_LAST}`}>
          <button type="button" className={`button ${COUPON_BTN}`} disabled={busy} onClick={apply}>Apply coupon</button>
        </p>
      </div>
      {error && !busy && <div className="woocommerce-error kg-gv-error" role="alert">{error}</div>}
      {ok && cart.coupons.length > 0 && <div className="woocommerce-message" role="status">Coupon code applied successfully.</div>}
    </>
  );
}
