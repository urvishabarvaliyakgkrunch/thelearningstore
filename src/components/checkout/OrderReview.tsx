// src/components/checkout/OrderReview.tsx
import { euro } from "@/lib/html";
import { dropCoupon } from "@/store/cartStore";
import type { Cart } from "@/types/cart";
import ShippingRates from "./ShippingRates";

type Props = { cart: Cart; busy: boolean; onChoose: (rateId: string, packageId: number) => void };

const Incl = () => <small className="includes_tax"> (incl. tax)</small>;

// "Your order" table (same rows and wording as the WordPress checkout)
export default function OrderReview({ cart, busy, onChoose }: Props) {
  return (
    <table className="shop_table woocommerce-checkout-review-order-table">
      <thead><tr><th className="product-name">Product</th><th className="product-total">Subtotal</th></tr></thead>
      <tbody>
        {cart.items.map((i) => (
          <tr key={i.key} className="cart_item">
            <td className="product-name">{i.name}&nbsp;<strong className="product-quantity">× {i.quantity}</strong></td>
            <td className="product-total">{euro(i.lineSubtotal)}<Incl /></td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="cart-subtotal"><th>Subtotal</th><td>{euro(cart.subtotal)}<Incl /></td></tr>
        {cart.coupons.map((c) => (
          <tr key={c.code} className="cart-discount">
            <th>Coupon: {c.code}</th>
            <td>-{euro(c.discount)} <a href="#remove-coupon" className="woocommerce-remove-coupon" onClick={(e) => { e.preventDefault(); dropCoupon(c.code); }}>[Remove]</a></td>
          </tr>
        ))}
        {cart.voucher && <tr className="cart-discount kg-gv-row"><th>Gift Voucher ({cart.voucher.code})</th><td>-{euro(cart.voucher.amount)}</td></tr>}
        <ShippingRates cart={cart} busy={busy} onChoose={onChoose} />
        <tr className="order-total">
          <th>Total</th>
          <td><strong>{euro(cart.total)}</strong>{cart.tax > 0 && <small className="includes_tax">(includes {euro(cart.tax)} {cart.taxLabel.replace(/\s*\(.*\)/, "")})</small>}</td>
        </tr>
      </tfoot>
    </table>
  );
}
