// src/components/cart/CheckoutReview.tsx
import { euro } from "@/lib/html";
import type { Cart } from "@/types/cart";

// "Your order" table + payment box
export default function CheckoutReview({ cart }: { cart: Cart }) {
  return (
    <div id="order_review" className="woocommerce-checkout-review-order">
      <table className="shop_table woocommerce-checkout-review-order-table">
        <thead>
          <tr><th className="product-name">Product</th><th className="product-total">Subtotal</th></tr>
        </thead>
        <tbody>
          {cart.items.map((i) => (
            <tr key={i.key} className="cart_item">
              <td className="product-name">{i.name}&nbsp;<strong className="product-quantity">× {i.quantity}</strong></td>
              <td className="product-total">{euro(i.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="cart-subtotal"><th>Subtotal</th><td>{euro(cart.subtotal)}</td></tr>
          {cart.coupons.map((c) => (
            <tr key={c.code} className="cart-discount"><th>Coupon: {c.code}</th><td>-{euro(c.discount)}</td></tr>
          ))}
          {cart.needsShipping && <tr className="shipping"><th>Shipping</th><td>{cart.shipping > 0 ? euro(cart.shipping) : "Free shipping"}</td></tr>}
          {cart.tax > 0 && <tr className="tax-total"><th>VAT</th><td>{euro(cart.tax)}</td></tr>}
          <tr className="order-total"><th>Total</th><td><strong>{euro(cart.total)}</strong></td></tr>
        </tfoot>
      </table>
      <div id="payment" className="woocommerce-checkout-payment">
        <div className="form-row place-order">
          <button type="button" className="button alt" id="place_order" disabled title="Payment is not connected yet">Place order</button>
        </div>
      </div>
    </div>
  );
}
