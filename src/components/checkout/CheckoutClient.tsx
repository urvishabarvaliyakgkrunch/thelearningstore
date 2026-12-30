// src/components/checkout/CheckoutClient.tsx
"use client";

import Skeleton from "@/components/checkout/CheckoutSkeleton";
import EmptyCart from "@/components/cart/EmptyCart";
import { useCheckout } from "@/hooks/useCheckout";
import { useCart } from "@/hooks/useCart";
import type { CheckoutConfig } from "@/types/checkout";
import GiftVoucher from "@/components/cart/GiftVoucher";
import AddressFields from "./AddressFields";
import OrderReview from "./OrderReview";
import PaymentBox from "./PaymentBox";
import CheckoutCoupon from "./CheckoutCoupon";
import { ADD_FIELDS, ADD_WRAP, BILLING, COL, COL2, FORM, HEAD, HEAD_SHIP, HEAD_ORDER, NOTES_ROW, REVIEW, SHIP_CHECK, SHIP_FIELDS, SHIP_LABEL, INPUT, TEXTAREA, LABEL, OPTIONAL, WRAP } from "./checkoutStyles";

function Form({ config }: { config: CheckoutConfig }) {
  const c = useCheckout(config);
  if (c.cart.items.length === 0) return <EmptyCart />;
  return (
    <>
    <CheckoutCoupon />
    <GiftVoucher checkout />
    <form name="checkout" className={`checkout woocommerce-checkout ${FORM}`} aria-label="Checkout" noValidate onSubmit={c.submit}>
      <div className={`col2-set ${COL2}`} id="customer_details">
        <div className={`col-1 ${COL}`}>
          <div className={`woocommerce-billing-fields ${BILLING}`}>
            <h3 className={HEAD}>Billing details</h3>
            <AddressFields prefix="billing" value={c.form.billing} config={config} errors={c.errors} onChange={(f, v) => c.setField("billing", f, v)} contact />
          </div>
        </div>
        <div className={`col-2 ${COL}`}>
          {c.cart.needsShipping ? (
            <div className={`woocommerce-shipping-fields ${SHIP_FIELDS}`}>
              <h3 id="ship-to-different-address" className={HEAD_SHIP}>
                <label className={`woocommerce-form__label woocommerce-form__label-for-checkbox checkbox ${SHIP_LABEL}`}>
                  <input className={`woocommerce-form__input woocommerce-form__input-checkbox input-checkbox ${SHIP_CHECK}`} type="checkbox" checked={c.form.shipToDifferent} onChange={(e) => c.patch({ shipToDifferent: e.target.checked })} /> <span>Ship to a different address?</span>
                </label>
              </h3>
              {c.form.shipToDifferent ? <AddressFields prefix="shipping" value={c.form.shipping} config={config} errors={c.errors} onChange={(f, v) => c.setField("shipping", f, v)} /> : null}
            </div>
          ) : null}
          <div className={`woocommerce-additional-fields ${ADD_FIELDS}`}>
            <h3 className={HEAD}>Additional information</h3>
            <div className={`woocommerce-additional-fields__field-wrapper ${ADD_WRAP}`}>
              <p className={`form-row notes ${NOTES_ROW}`} id="order_comments_field">
                <label className={LABEL} htmlFor="order_comments">Order notes <span className={`optional ${OPTIONAL}`}>(optional)</span></label>
                <span className={`woocommerce-input-wrapper ${WRAP}`}>
                  <textarea name="order_comments" className={`input-text ${TEXTAREA}`} id="order_comments" rows={2} cols={5} placeholder="Notes about your order, e.g. special notes for delivery." value={c.form.notes} onChange={(e) => c.patch({ notes: e.target.value })} />
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <h3 id="order_review_heading" className={HEAD_ORDER}>Your order</h3>
      <div id="order_review" className={`woocommerce-checkout-review-order ${REVIEW}`}>
        <OrderReview cart={c.cart} busy={c.busy} onChoose={c.choose} />
        <PaymentBox config={config} payment={c.form.payment} terms={c.form.terms} errors={c.errors} pending={c.pending} message={c.message} onPayment={(id) => c.patch({ payment: id })} onTerms={(v) => c.patch({ terms: v })} />
      </div>
    </form>
    </>
  );
}

// Checkout page body. Cart and addresses are per visitor, so everything here runs in the browser.
export default function CheckoutClient({ config }: { config: CheckoutConfig | null }) {
  const { ready } = useCart();
  if (!config) return <ul className="woocommerce-error" role="alert"><li>Checkout is not available right now. Please try again in a minute.</li></ul>;
  if (!ready) return <Skeleton />;
  return <Form config={config} />;
}
