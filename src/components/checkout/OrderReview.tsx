// src/components/checkout/OrderReview.tsx
import { euro } from "@/lib/html";
import { dropCoupon } from "@/store/cartStore";
import type { Cart } from "@/types/cart";
import { FOOT_TD, FOOT_TH, REMOVE_COUPON, RV_TABLE, RV_TD_NAME, RV_TD_TOTAL, RV_TH_NAME, RV_TH_TOTAL, TAX_NOTE, TAX_NOTE_TOTAL, TOTAL_TD, TOTAL_TH } from "./checkoutStyles";
import ShippingRates from "./ShippingRates";

type Props = { cart: Cart; busy: boolean; onChoose: (rateId: string, packageId: number) => void };

const Incl = () => <small className={`includes_tax ${TAX_NOTE}`}> (incl. tax)</small>;

// "Your order" table (same rows and wording as the WordPress checkout)
export default function OrderReview({ cart, busy, onChoose }: Props) {
  return (
    <table className={`shop_table woocommerce-checkout-review-order-table ${RV_TABLE}`}>
      <thead><tr><th className={`product-name ${RV_TH_NAME}`}>Product</th><th className={`product-total ${RV_TH_TOTAL}`}>Subtotal</th></tr></thead>
      <tbody>
        {cart.items.map((i) => (
          <tr key={i.key} className="cart_item">
            <td className={`product-name ${RV_TD_NAME}`}>{i.name}&nbsp;<strong className="product-quantity">× {i.quantity}</strong></td>
            <td className={`product-total ${RV_TD_TOTAL}`}>{euro(i.lineSubtotal)}<Incl /></td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="cart-subtotal"><th className={FOOT_TH}>Subtotal</th><td className={FOOT_TD}>{euro(cart.subtotal)}<Incl /></td></tr>
        {cart.coupons.map((c) => (
          <tr key={c.code} className="cart-discount">
            <th className={FOOT_TH}>Coupon: {c.code}</th>
            <td className={FOOT_TD}>-{euro(c.discount)} <a href="#remove-coupon" className={`woocommerce-remove-coupon ${REMOVE_COUPON}`} onClick={(e) => { e.preventDefault(); dropCoupon(c.code); }}>[Remove]</a></td>
          </tr>
        ))}
        {cart.voucher && <tr className="cart-discount kg-gv-row"><th className={FOOT_TH}>Gift Voucher ({cart.voucher.code})</th><td className={FOOT_TD}>-{euro(cart.voucher.amount)}</td></tr>}
        <ShippingRates cart={cart} busy={busy} onChoose={onChoose} />
        <tr className="order-total">
          <th className={TOTAL_TH}>Total</th>
          <td className={TOTAL_TD}><strong>{euro(cart.total)}</strong>{cart.tax > 0 && <small className={`includes_tax ${TAX_NOTE_TOTAL}`}>(includes {euro(cart.tax)} {cart.taxLabel.replace(/\s*\(.*\)/, "")})</small>}</td>
        </tr>
      </tfoot>
    </table>
  );
}
