// src/components/cart/CartTotals.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useState } from "react";
import { euro } from "@/lib/html";
import SearchSelect from "./SearchSelect";
import { chooseShipping, dropCoupon, saveCustomer } from "@/store/cartStore";
import type { Cart } from "@/types/cart";
import type { CheckoutCountry } from "@/types/checkout";

type Props = { cart: Cart; busy?: boolean; countries?: CheckoutCountry[]; checkoutLink?: boolean };

// Subtotal / Shipment / VAT / Total box (right side of the cart page), same rows as the WordPress cart
export default function CartTotals({ cart, busy = false, countries = [], checkoutLink = true }: Props) {
  const [editing, setEditing] = useState(false);
  const [addr, setAddr] = useState(cart.shipTo);
  const country = countries.find((c) => c.code === addr.country);
  const states = country?.states ?? null;
  const dest = countries.find((c) => c.code === cart.shipTo.country);
  // WP format: city, county, postcode, country
  const destName = [cart.shipTo.city, dest?.states?.[cart.shipTo.state] ?? cart.shipTo.state, cart.shipTo.postcode, dest?.name || cart.shipTo.country].filter(Boolean).join(", ");

  const save = async () => {
    await saveCustomer(null, { first_name: "", last_name: "", company: "", address_1: "", address_2: "", phone: "", city: addr.city, state: addr.state, postcode: addr.postcode, country: addr.country });
    setEditing(false);
  };

  return (
    <div className="cart_totals">
      <table cellSpacing={0} className="shop_table shop_table_responsive">
        <tbody>
          <tr className="cart-subtotal"><th>Subtotal</th><td data-title="Subtotal">{euro(cart.subtotal)}</td></tr>
          {cart.coupons.map((c) => (
            <tr key={c.code} className="cart-discount"><th>Coupon: {c.code}</th><td data-title="Coupon">-{euro(c.discount)} <a href="#remove-coupon" className="woocommerce-remove-coupon" onClick={(e) => { e.preventDefault(); dropCoupon(c.code); }}>[Remove]</a></td></tr>
          ))}
          {cart.voucher && <tr className="cart-discount kg-gv-row"><th>Gift Voucher ({cart.voucher.code})</th><td data-title="Gift Voucher">-{euro(cart.voucher.amount)}</td></tr>}
          {cart.needsShipping && (
            <tr className="shipping woocommerce-shipping-totals">
              <th>Shipment</th>
              <td data-title="Shipment">
                {cart.shippingRates.length > 0 ? (
                  <ul id="shipping_method" className="woocommerce-shipping-methods">
                    {cart.shippingRates.map((r) => (
                      <li key={r.id}>
                        <input type="radio" className="shipping_method" name="shipping_method" id={`cart_sm_${r.id}`} checked={r.selected} disabled={busy} onChange={() => chooseShipping(r.id, cart.shippingPackage)} />
                        <label htmlFor={`cart_sm_${r.id}`}>{r.name}{r.price > 0 ? `: ${euro(r.price)}` : ""}</label>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="woocommerce-shipping-destination">Enter your address to see the shipping options.</p>
                )}
                {destName && <p className="woocommerce-shipping-destination">Shipping to <strong>{destName}</strong>.</p>}
                {countries.length > 0 && (
                  <a href="#change-address" className="shipping-calculator-button" onClick={(e) => { e.preventDefault(); setAddr({ ...cart.shipTo, country: countries.some((c) => c.code === cart.shipTo.country) ? cart.shipTo.country : countries[0].code }); setEditing(!editing); }}>Change address</a>
                )}
                {editing && (
                  <div className="shipping-calculator-form">
                    <SearchSelect label="Country" value={addr.country} options={countries.map((c) => ({ value: c.code, label: c.name }))} onChange={(v) => setAddr({ ...addr, country: v, state: "" })} />
                    {states ? (
                      <SearchSelect label="County" value={addr.state} placeholder="Select a county…" options={Object.entries(states).map(([code, name]) => ({ value: code, label: name }))} onChange={(v) => setAddr({ ...addr, state: v })} />
                    ) : (
                      <input type="text" aria-label="State / County" placeholder="State / County" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} />
                    )}
                    <input type="text" aria-label="Town / City" placeholder="Town / City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
                    <input type="text" aria-label="Postcode" placeholder="Postcode / Eircode" value={addr.postcode} onChange={(e) => setAddr({ ...addr, postcode: e.target.value })} />
                    <button type="button" className="button" disabled={busy} onClick={save}>Update</button>
                  </div>
                )}
              </td>
            </tr>
          )}
          {cart.tax > 0 && <tr className="tax-total"><th>{cart.taxLabel}</th><td data-title="VAT">{euro(cart.tax)}</td></tr>}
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
