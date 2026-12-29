// src/components/product/VariationPicker.tsx
"use client";

import { useState } from "react";
import AddingLabel from "@/components/cart/AddingLabel";
import { createPortal } from "react-dom";
import { useCart } from "@/hooks/useCart";
import { euro } from "@/lib/html";
import { addVariations } from "@/store/cartStore";
import type { VariationPick, VariationRow } from "@/types/shop";

type Props = { rows: VariationRow[]; inStock: boolean; onAdded?: () => void; wrapClass?: string; cartSlot?: HTMLElement | null };

// Table of the choices of a variable product (qty per row) + one Add To Cart button; same markup/classes as the WP theme
export default function VariationPicker({ rows, inStock, onAdded, wrapClass = "", cartSlot }: Props) {
  const [qty, setQty] = useState<Record<number, number>>({});
  const [chosen, setChosen] = useState<Record<string, string>>({}); // "<rowId>|<attribute>" -> slug
  const [note, setNote] = useState("");
  const { busy } = useCart();

  const add = () => {
    const picks: VariationPick[] = [];
    for (const r of rows) {
      const q = qty[r.id] ?? 0;
      if (q <= 0) continue;
      const missing = r.open.find((o) => !chosen[`${r.id}|${o.attribute}`]);
      if (missing) return setNote(`Please choose ${missing.attribute} for ${r.label}.`);
      picks.push({ id: r.id, quantity: q, variation: [...r.auto, ...r.open.map((o) => ({ attribute: o.attribute, value: chosen[`${r.id}|${o.attribute}`] }))] });
    }
    if (!picks.length) return setNote("Please enter a quantity for at least one option.");
    setNote("");
    // Quantities stay in the boxes when WooCommerce refuses (e.g. not enough stock), so the visitor can fix them
    void addVariations(picks).then((ok) => {
      if (!ok) return;
      setQty({});
      onAdded?.();
    });
  };

  if (!rows.length) return null;
  const cart = (
    <div className="kg-qv-var-cart">
      <button type="button" className="button kg-qv-var-cart__btn single_add_to_cart_button alt" disabled={!inStock || busy} onClick={add}>{inStock ? <AddingLabel addKey="variations">Add To Cart</AddingLabel> : "Out Of Stock"}</button>
    </div>
  );
  return (
    <div className={`kg-sp-variable-form ${wrapClass}`}>
      <div className="kg-qv-var-table-wrap">
        <table className="kg-qv-var-table">
          <thead>
            <tr>
              <th className="kg-qv-var-table__qty">QTY</th>
              <th className="kg-qv-var-table__name">{rows[0].group.toUpperCase()}</th>
              <th className="kg-qv-var-table__price">PRICE</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={`kg-qv-var-table__row${r.inStock ? "" : " is-oos"}`} data-variation-id={r.id}>
                <td className="kg-qv-var-table__qty">
                  <input type="number" className="kg-qv-var-qty" value={qty[r.id] ?? 0} min={0} max={r.maxQty} step={1} disabled={!r.inStock} aria-label={`Quantity for ${r.label}`} onChange={(e) => setQty({ ...qty, [r.id]: Math.max(0, Number(e.target.value) || 0) })} />
                </td>
                <td className="kg-qv-var-table__name">
                  {r.label}{r.sku ? ` ( Sku ${r.sku} )` : ""}
                  {r.open.map((o) => (
                    <select key={o.attribute} aria-label={o.attribute} value={chosen[`${r.id}|${o.attribute}`] ?? ""} onChange={(e) => setChosen({ ...chosen, [`${r.id}|${o.attribute}`]: e.target.value })}>
                      <option value="">{o.attribute}…</option>
                      {o.options.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                    </select>
                  ))}
                </td>
                <td className="kg-qv-var-table__price"><span className="kg-qv-var-price"><span className="woocommerce-Price-amount amount">{euro(r.price)}</span></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <p className="kg-qv-var-note" role="alert">{note}</p>}
      {cartSlot ? createPortal(cart, cartSlot) : cart}
    </div>
  );
}
