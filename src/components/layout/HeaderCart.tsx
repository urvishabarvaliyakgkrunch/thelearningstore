// src/components/layout/HeaderCart.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { euro } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { removeFromCart } from "@/store/cartStore";
import { CartIcon } from "./Icons";

// Cart pill in the blue bar + hover mini cart (live from the WP cart)
export default function HeaderCart() {
  const { cart } = useCart();
  // After a click on a link (also one to the page we are already on) the popup closes; it opens again on the next hover
  const [closed, setClosed] = useState(false);
  return (
    <div className={`cart-wrap${closed ? " is-closed" : ""}`} id="tlsCartWrap" onMouseLeave={() => setClosed(false)} onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a[href]:not([href=\"#remove\"])")) setClosed(true); }}>
      <Link href="/cart/" className="cart" title="View Cart" id="tlsCartToggle" aria-haspopup="true" aria-expanded="false">
        <span className="cart__meta">
          <span className="cart__count-text">{cart.count} item(s) - {euro(cart.total)}</span>
        </span>
        <span className="cart__icon" aria-hidden="true">
          <CartIcon />
          <span className="cart__badge">{cart.count}</span>
        </span>
      </Link>
      <div className="cart-dropdown" id="tlsCartDropdown">
        <div className="widget_shopping_cart_content">
          {cart.items.length === 0 ? (
            <p className="woocommerce-mini-cart__empty-message">No products in the cart.</p>
          ) : (
            <>
              <ul className="woocommerce-mini-cart cart_list product_list_widget">
                {cart.items.map((i) => (
                  <li key={i.key} className="woocommerce-mini-cart-item mini_cart_item">
                    <table className="table">
                      <tbody>
                        <tr>
                          <td className="text-center td-image">
                            <Link href={i.path}><Image src={wpImageOr(i.image)} alt={i.name} width={60} height={60} sizes="60px" /></Link>
                          </td>
                          <td className="text-left td-name"><Link href={i.path}>{i.name}</Link></td>
                          <td className="text-right td-qty">x {i.quantity}</td>
                          <td className="text-right td-total">{euro(i.price)}</td>
                          <td className="text-center td-remove">
                            <a role="button" href="#remove" className="remove remove_from_cart_button" aria-label={`Remove ${i.name} from cart`} onClick={(e) => { e.preventDefault(); removeFromCart(i.key); }}>&times;</a>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </li>
                ))}
              </ul>
              <div className="woocommerce-mini-cart__total total">
                <div className="mini-cart-totals__row"><span>Subtotal:</span><span className="total-price">{euro(cart.subtotal)}</span></div>
                {cart.needsShipping && cart.shippingRates.length > 0 && <div className="mini-cart-totals__row"><span>Shipping:</span><span className="total-price">{cart.shipping > 0 ? euro(cart.shipping) : "Free"}</span></div>}
                {cart.tax > 0 && <div className="mini-cart-totals__row"><span>{cart.taxLabel}:</span><span className="total-price">{euro(cart.tax)}</span></div>}
                <div className="mini-cart-totals__row mini-cart-totals__row--total"><span>Total:</span><span className="total-price">{euro(cart.total)}</span></div>
              </div>
              <p className="woocommerce-mini-cart__buttons buttons">
                <Link href="/cart/" className="button wc-forward kg-mini-cart__view-cart">View cart</Link>
                <Link href="/checkout/" className="button checkout wc-forward kg-mini-cart__checkout">Checkout securely</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
