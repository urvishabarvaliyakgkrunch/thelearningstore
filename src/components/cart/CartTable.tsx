// src/components/cart/CartTable.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { euro } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { removeFromCart } from "@/store/cartStore";
import type { CartItem } from "@/types/cart";
import { CART_TABLE, NAME_LINK, QTY_INPUT, QTY_WRAP, REMOVE, TD_LEFT_NOWRAP, TD_QTY, TD_RIGHT, TD_TEXT, TD_THUMB, TH_LEFT, TH_LEFT_NOWRAP, TH_RIGHT, TH_THUMB, THUMB_IMG } from "./cartStyles";

export type QtyEdits = Record<string, string>;

// Like WP: typing a new quantity only enables the Update button (CartPageClient); Update / Enter saves it
function QtyCell({ item, edits, onEdit, onUpdate }: { item: CartItem; edits: QtyEdits; onEdit: (key: string, value: string) => void; onUpdate: () => void }) {
  return (
    <td className={`product-quantity ${TD_QTY}`} data-title="Quantity">
      <div className={`quantity ${QTY_WRAP}`}>
        <label className="screen-reader-text" htmlFor={`qty-${item.key}`}>{item.name} quantity</label>
        <input id={`qty-${item.key}`} type="number" className={`input-text qty text ${QTY_INPUT}`} value={edits[item.key] ?? String(item.quantity)} min={0} max={item.max} step={1} inputMode="numeric" onChange={(e) => onEdit(item.key, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onUpdate(); } }} />
      </div>
      <a role="button" href="#remove" className={`remove ${REMOVE}`} aria-label={`Remove ${item.name} from cart`} onClick={(e) => { e.preventDefault(); removeFromCart(item.key); }}>&times;</a>
    </td>
  );
}

// The items table (image, name, model, SKU, quantity, unit price, total)
export default function CartTable({ items, edits, onEdit, onUpdate }: { items: CartItem[]; edits: QtyEdits; onEdit: (key: string, value: string) => void; onUpdate: () => void }) {
  return (
    <table className={`shop_table shop_table_responsive cart woocommerce-cart-form__contents ${CART_TABLE}`} cellSpacing={0}>
      <thead>
        <tr>
          <th className={`product-thumbnail ${TH_THUMB}`}>Image</th>
          <th scope="col" className={`product-name ${TH_LEFT}`}>Product Name</th>
          <th scope="col" className={`product-model ${TH_LEFT_NOWRAP}`}>Model</th>
          <th scope="col" className={`product-sku ${TH_LEFT_NOWRAP}`}>SKU</th>
          <th scope="col" className={`product-quantity ${TH_LEFT}`}>Quantity</th>
          <th scope="col" className={`product-price ${TH_RIGHT}`}>Unit Price</th>
          <th scope="col" className={`product-subtotal ${TH_RIGHT}`}>Total</th>
        </tr>
      </thead>
      <tbody>
        {items.map((i) => (
          <tr key={`${i.key}-${i.quantity}`} className="woocommerce-cart-form__cart-item cart_item">
            <td className={`product-thumbnail ${TD_THUMB}`}>
              <Link href={i.path}><Image className={THUMB_IMG} src={wpImageOr(i.image)} alt={i.name} width={100} height={100} sizes="100px" /></Link>
            </td>
            <td className={`product-name ${TD_TEXT}`} data-title="Product"><Link className={NAME_LINK} href={i.path}>{i.name}</Link></td>
            <td className={`product-model ${TD_LEFT_NOWRAP}`} data-title="Model">{i.sku}</td>
            <td className={`product-sku ${TD_LEFT_NOWRAP}`} data-title="SKU">{i.sku}</td>
            <QtyCell item={i} edits={edits} onEdit={onEdit} onUpdate={onUpdate} />
            <td className={`product-price ${TD_RIGHT}`} data-title="Price">{euro(i.price)}</td>
            <td className={`product-subtotal ${TD_RIGHT}`} data-title="Subtotal">{euro(i.lineTotal)} <small className="tax_label">(incl. tax)</small></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
