// src/components/lists/WishlistAccountTable.tsx
"use client";

import Image from "next/image";
import { useState } from "react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import Link from "@/components/layout/SkelLink";
import { euro } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { wishlistStore } from "@/store/listStore";
import type { ListProduct } from "@/types/lists";

// Same look as the WP account "Wishlist" tab: white table, striped rows, quantity box + blue Add to cart button
const CELL = "border-[1px] border-solid border-tls-text px-[10px] py-[8px] align-middle text-[14px] text-tls-dim";
const BTN =
  "inline-flex h-[36px] cursor-pointer items-center justify-center rounded-[2px] border-0 bg-tls-blue px-[20px] text-[14px] leading-[1] font-[400] text-white! uppercase no-underline! hover:bg-tls-orange disabled:cursor-not-allowed disabled:bg-tls-buy-off disabled:hover:bg-tls-buy-off";
const QTY = "mb-[10px] block h-[36px] w-[56px] rounded-[2px] border-[1px] border-solid border-tls-placeholder bg-white px-[8px] text-[14px] text-tls-text disabled:border-tls-edge disabled:text-tls-placeholder";

function Row({ p }: { p: ListProduct }) {
  const [qty, setQty] = useState(1);
  const showQty = !p.variable && (p.inStock ? p.maxQty > 1 : true);
  return (
    <tr className={"odd:bg-white even:bg-tls-zebra"} data-id={p.id}>
      <td className={`${CELL} w-[34px] text-center`}>
        <button type="button" aria-label={`Remove ${p.name}`} className="cursor-pointer border-0 bg-transparent p-0 text-[18px] leading-[1] text-tls-text" onClick={() => wishlistStore.remove(p.id)}>×</button>
      </td>
      <td className={`${CELL} w-[100px] p-[4px]`}>
        <Link href={p.path}><Image className="block h-auto w-full" src={wpImageOr(p.image)} alt={p.name} width={100} height={100} sizes="100px" /></Link>
      </td>
      <td className={CELL}>
        <div><Link className="text-[14px] font-[700] text-tls-orange no-underline hover:underline" href={p.path}>{p.name}</Link></div>
        <div className="mt-[4px] text-[16px] text-tls-dim"><span className="woocommerce-Price-amount amount">{euro(p.price)}</span></div>
      </td>
      <td className={`${CELL} w-[26%]`}>
        <p className={`stock ${p.inStock ? "in-stock" : "out-of-stock"} mb-[10px] mt-0`}>{p.inStock ? (p.maxQty < 9999 ? `${p.maxQty} in stock` : "In stock") : "Out of stock"}</p>
        {showQty && (
          <input type="number" className={QTY} value={p.inStock ? qty : 1} min={1} max={p.maxQty} step={1} disabled={!p.inStock} aria-label={`Quantity of ${p.name}`}
            onChange={(e) => setQty(Math.min(p.maxQty, Math.max(1, Number(e.target.value) || 1)))} />
        )}
        {p.variable && p.inStock && <Link className={BTN} href={p.path}>Select option</Link>}
        {!p.variable && p.inStock && <AddToCartButton productId={p.id} quantity={qty} className={BTN} label="Add to cart" />}
        {!p.inStock && <button type="button" className={BTN} disabled>Out of stock</button>}
      </td>
    </tr>
  );
}

export default function WishlistAccountTable({ products }: { products: ListProduct[] }) {
  return (
    <table className="w-full border-collapse border-[1px] border-solid border-tls-text bg-white">
      <tbody>{products.map((p) => <Row key={p.id} p={p} />)}</tbody>
    </table>
  );
}
