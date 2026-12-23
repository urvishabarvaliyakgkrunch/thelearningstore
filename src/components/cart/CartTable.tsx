// src/components/cart/CartTable.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { euro } from "@/lib/html";
import { wpImage } from "@/lib/wpUrl";
import { removeFromCart, setQuantity } from "@/store/cartStore";
import type { CartItem } from "@/types/cart";

function QtyCell({ item }: { item: CartItem }) {
  const [qty, setQty] = useState(item.quantity);
  return (
    <td className="product-quantity" data-title="Quantity">
      <div className="quantity">
        <label className="screen-reader-text" htmlFor={`qty-${item.key}`}>{item.name} quantity</label>
        <input id={`qty-${item.key}`} type="number" className="input-text qty text" value={qty} min={0} max={item.max} step={1} inputMode="numeric" onChange={(e) => setQty(Number(e.target.value))} onBlur={() => qty !== item.quantity && setQuantity(item.key, qty)} />
      </div>
      <a role="button" href="#remove" className="remove" aria-label={`Remove ${item.name} from cart`} onClick={(e) => { e.preventDefault(); removeFromCart(item.key); }}>&times;</a>
    </td>
  );
}

// The items table (image, name, model, SKU, quantity, unit price, total)
export default function CartTable({ items }: { items: CartItem[] }) {
  return (
    <table className="shop_table shop_table_responsive cart woocommerce-cart-form__contents" cellSpacing={0}>
      <thead>
        <tr>
          <th className="product-thumbnail">Image</th>
          <th scope="col" className="product-name">Product Name</th>
          <th scope="col" className="product-model">Model</th>
          <th scope="col" className="product-sku">SKU</th>
          <th scope="col" className="product-quantity">Quantity</th>
          <th scope="col" className="product-price">Unit Price</th>
          <th scope="col" className="product-subtotal">Total</th>
        </tr>
      </thead>
      <tbody>
        {items.map((i) => (
          <tr key={`${i.key}-${i.quantity}`} className="woocommerce-cart-form__cart-item cart_item">
            <td className="product-thumbnail">
              <Link href={i.path}>{i.image && <Image src={wpImage(i.image)} alt={i.name} width={100} height={100} sizes="100px" />}</Link>
            </td>
            <td className="product-name" data-title="Product"><Link href={i.path}>{i.name}</Link></td>
            <td className="product-model" data-title="Model">{i.sku}</td>
            <td className="product-sku" data-title="SKU">{i.sku}</td>
            <QtyCell item={i} />
            <td className="product-price" data-title="Price">{euro(i.price)}</td>
            <td className="product-subtotal" data-title="Subtotal">{euro(i.lineTotal)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
