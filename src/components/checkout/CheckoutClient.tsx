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

function Form({ config }: { config: CheckoutConfig }) {
  const c = useCheckout(config);
  if (c.cart.items.length === 0) return <EmptyCart />;
  return (
    <>
    <CheckoutCoupon />
    <GiftVoucher />
    <form name="checkout" className="checkout woocommerce-checkout" aria-label="Checkout" noValidate onSubmit={c.submit}>
      <div className="col2-set" id="customer_details">
        <div className="col-1">
          <div className="woocommerce-billing-fields">
            <h3>Billing details</h3>
            <AddressFields prefix="billing" value={c.form.billing} config={config} errors={c.errors} onChange={(f, v) => c.setField("billing", f, v)} contact />
          </div>
        </div>
        <div className="col-2">
          {c.cart.needsShipping ? (
            <div className="woocommerce-shipping-fields">
              <h3 id="ship-to-different-address">
                <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
                  <input className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" type="checkbox" checked={c.form.shipToDifferent} onChange={(e) => c.patch({ shipToDifferent: e.target.checked })} /> <span>Ship to a different address?</span>
                </label>
              </h3>
              {c.form.shipToDifferent ? <AddressFields prefix="shipping" value={c.form.shipping} config={config} errors={c.errors} onChange={(f, v) => c.setField("shipping", f, v)} /> : null}
            </div>
          ) : null}
          <div className="woocommerce-additional-fields">
            <h3>Additional information</h3>
            <div className="woocommerce-additional-fields__field-wrapper">
              <p className="form-row notes" id="order_comments_field">
                <label htmlFor="order_comments">Order notes <span className="optional">(optional)</span></label>
                <span className="woocommerce-input-wrapper">
                  <textarea name="order_comments" className="input-text" id="order_comments" rows={2} cols={5} placeholder="Notes about your order, e.g. special notes for delivery." value={c.form.notes} onChange={(e) => c.patch({ notes: e.target.value })} />
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <h3 id="order_review_heading">Your order</h3>
      <div id="order_review" className="woocommerce-checkout-review-order">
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
