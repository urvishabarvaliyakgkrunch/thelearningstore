// src/components/cart/CartTotals.tsx
import Link from "next/link";
import { euro } from "@/lib/html";
import type { Cart } from "@/types/cart";

// Sub-Total / VAT / Total box (right side of the cart page)
export default function CartTotals({ cart, checkoutLink = true }: { cart: Cart; checkoutLink?: boolean }) {
  return (
    <div className="cart_totals">
      <table cellSpacing={0} className="shop_table shop_table_responsive">
        <tbody>
          <tr className="cart-subtotal"><th>Subtotal</th><td data-title="Subtotal">{euro(cart.subtotal)}</td></tr>
          {cart.coupons.map((c) => (
            <tr key={c.code} className="cart-discount"><th>Coupon: {c.code}</th><td data-title="Coupon">-{euro(c.discount)}</td></tr>
          ))}
          {cart.needsShipping && (
            <tr className="shipping woocommerce-shipping-totals"><th>Shipping</th><td data-title="Shipping">{cart.shipping > 0 ? euro(cart.shipping) : "Calculated at checkout"}</td></tr>
          )}
          {cart.tax > 0 && <tr className="tax-total"><th>VAT</th><td data-title="VAT">{euro(cart.tax)}</td></tr>}
          <tr className="order-total"><th>Total</th><td data-title="Total"><strong>{euro(cart.total)}</strong></td></tr>
        </tbody>
      </table>
      {checkoutLink && (
        <div className="wc-proceed-to-checkout">
          <div className="float-start"><Link href="/" className="btn shop-now-btn">Continue Shopping</Link></div>
          <div className="float-end"><Link href="/checkout/" className="checkout-button button alt wc-forward">Proceed to checkout</Link></div>
        </div>
      )}
    </div>
  );
}
