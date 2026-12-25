// src/components/cart/GiftVoucher.tsx
"use client";

import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { euro } from "@/lib/html";
import { addVoucher, dropVoucher } from "@/store/cartStore";

// "Gift Certificate" box (cart + checkout). Not a <form>, so it can sit near the checkout form without nesting.
export default function GiftVoucher({ showError = false }: { showError?: boolean }) {
  const { cart, busy, error } = useCart();
  const [code, setCode] = useState("");
  const v = cart.voucher;
  const apply = () => {
    if (!code.trim() || busy) return;
    addVoucher(code.trim());
    setCode("");
  };

  return (
    <div className="kg-gv-form">
      <h3>Gift Certificate</h3>
      {v ? (
        <>
          <p>
            <strong>Applied:</strong> {v.code} ({euro(v.amount)})
            {v.amount < v.value && <><br /><small>Using {euro(v.amount)} of {euro(v.value)} voucher value.</small></>}
          </p>
          <button type="button" className="button" disabled={busy} onClick={() => dropVoucher()}>Remove Gift Certificate</button>
        </>
      ) : (
        <div className="kg-gv-field">
          <input type="text" className="input-text" value={code} aria-label="Gift certificate code" placeholder="Enter your gift certificate code here" onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), apply())} />
          <button type="button" className="button" disabled={busy} onClick={apply}>Apply Gift Certificate</button>
        </div>
      )}
      {showError && error && <div className="woocommerce-error kg-gv-error" role="alert">{error}</div>}
    </div>
  );
}
