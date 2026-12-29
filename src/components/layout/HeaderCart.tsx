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

// Mini cart panel: shows on hover of the pill (not right after a link click = .is-closed) or with .is-open
const DROPDOWN = [
  "invisible absolute top-[calc(100%+14px)] right-0 z-999 w-[400px] max-w-[90vw] rounded-lg border border-tls-border bg-white p-[18px] opacity-0",
  "[box-shadow:0_12px_32px_rgba(0,0,0,.16)] [transform:translateY(8px)] [transition:opacity_.18s_ease,transform_.18s_ease,visibility_.18s] max-782:right-[-10px] max-782:w-[320px]",
  "group-[:not(.is-closed):hover]/cart:visible group-[:not(.is-closed):hover]/cart:opacity-100 group-[:not(.is-closed):hover]/cart:[transform:translateY(0)]",
  "group-[.is-open]/cart:visible group-[.is-open]/cart:opacity-100 group-[.is-open]/cart:[transform:translateY(0)]",
].join(" ");
const TD = "border-0 bg-white p-2";
const TD_NUM = `${TD} text-[13px] whitespace-nowrap text-tls-dim`;
const ROW = "mx-0 my-[6px] flex justify-between text-tls-text";
const TOTAL_ROW = `${ROW} text-[14px]`;
const MINI_BTN = "flex-1 rounded-[4px] px-[10px] py-3 text-center text-[13px] font-bold tracking-[.3px] text-white uppercase no-underline";

// Cart pill in the blue bar + hover mini cart (live from the WP cart)
export default function HeaderCart() {
  const { cart } = useCart();
  // After a click on a link (also one to the page we are already on) the popup closes; it opens again on the next hover
  const [closed, setClosed] = useState(false);
  return (
    <div className={closed ? "group/cart relative z-3 is-closed" : "group/cart relative z-3"} id="tlsCartWrap" onMouseLeave={() => setClosed(false)} onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a[href]:not([href=\"#remove\"])")) setClosed(true); }}>
      <Link href="/cart/" className="group/pill flex h-10 cursor-pointer items-center gap-[10px] bg-tls-blue text-[14px] font-normal text-[rgba(255,255,255,0.7)] no-underline transition-[color] duration-150 ease-[ease] hover:text-white" title="View Cart" id="tlsCartToggle" aria-haspopup="true" aria-expanded="false">
        <span className="px-3 text-right leading-[1.2] whitespace-nowrap">
          <span className="block text-[14px] leading-[1.2] font-medium whitespace-nowrap text-[rgba(255,255,255,0.7)] group-hover/cart:text-white">{cart.count} item(s) - {euro(cart.total)}</span>
        </span>
        <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-[50%] border border-white text-white transition-[background-color] duration-150 ease-[ease] group-hover/pill:bg-tls-blue [&_svg]:h-[26px] [&_svg]:w-[26px] [&_svg_path]:fill-white" aria-hidden="true">
          <CartIcon />
          <span className="absolute top-[-8px] right-[-10px] inline-flex h-5 min-w-5 items-center justify-center rounded-[50%] border-2 border-tls-topbar bg-tls-badge p-0 text-center text-[11px] leading-[18px] font-bold text-white">{cart.count}</span>
        </span>
      </Link>
      <div className={DROPDOWN} id="tlsCartDropdown">
        <div className="widget_shopping_cart_content">
          {cart.items.length === 0 ? (
            <p className="woocommerce-mini-cart__empty-message m-0 text-center text-tls-empty">No products in the cart.</p>
          ) : (
            <>
              <ul className="woocommerce-mini-cart cart_list product_list_widget mx-0 mt-0 mb-[14px] max-h-[320px] list-none overflow-y-auto p-0">
                {cart.items.map((i) => (
                  <li key={i.key} className="woocommerce-mini-cart-item mini_cart_item border-b border-tls-border p-0 last:border-b-0">
                    <table className="mb-0 w-full border-collapse border-0">
                      <tbody>
                        <tr>
                          <td className={`${TD} text-center [&_img]:h-11 [&_img]:w-11 [&_img]:min-w-11 [&_img]:rounded-[4px] [&_img]:object-contain`}>
                            <Link href={i.path}><Image src={wpImageOr(i.image)} alt={i.name} width={60} height={60} sizes="60px" /></Link>
                          </td>
                          <td className={`${TD} text-left`}><Link className="text-[14px] font-medium text-tls-blue underline" href={i.path}>{i.name}</Link></td>
                          <td className={`${TD_NUM} text-right`}>x {i.quantity}</td>
                          <td className={`${TD_NUM} text-right`}>{euro(i.price)}</td>
                          <td className={`${TD} text-center`}>
                            <a role="button" href="#remove" className="remove remove_from_cart_button block items-center pl-0 text-center text-[22px] leading-none text-tls-orange no-underline hover:bg-transparent" aria-label={`Remove ${i.name} from cart`} onClick={(e) => { e.preventDefault(); removeFromCart(i.key); }}>&times;</a>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </li>
                ))}
              </ul>
              <div className="woocommerce-mini-cart__total total mx-0 mt-0 mb-[14px] border-t border-tls-border pt-3">
                <div className={TOTAL_ROW}><span>Subtotal:</span><span className="total-price">{euro(cart.subtotal)}</span></div>
                {cart.needsShipping && cart.shippingRates.length > 0 && <div className={TOTAL_ROW}><span>Shipping:</span><span className="total-price">{cart.shipping > 0 ? euro(cart.shipping) : "Free"}</span></div>}
                {cart.tax > 0 && <div className={TOTAL_ROW}><span>{cart.taxLabel}:</span><span className="total-price">{euro(cart.tax)}</span></div>}
                <div className={`${ROW} mt-[10px] text-[16px] font-bold`}><span>Total:</span><span className="total-price">{euro(cart.total)}</span></div>
              </div>
              <p className="woocommerce-mini-cart__buttons buttons m-0 flex gap-[10px]">
                <Link href="/cart/" className={`button wc-forward ${MINI_BTN} bg-tls-blue hover:bg-tls-blue-dark`}>View cart</Link>
                <Link href="/checkout/" className={`button checkout wc-forward ${MINI_BTN} bg-tls-green hover:bg-tls-green-dark`}>Checkout securely</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
