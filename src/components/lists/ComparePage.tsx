// src/components/lists/ComparePage.tsx
"use client";

import Image from "next/image";
import AddingLabel from "@/components/cart/AddingLabel";
import Link from "@/components/layout/SkelLink";
import { useState, type ReactNode } from "react";
import { useList, useListProducts } from "@/hooks/useList";
import { euro } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { addToCart } from "@/store/cartStore";
import { compareStore } from "@/store/listStore";
import type { ListProduct } from "@/types/lists";

const Trash = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4V2h10v2h5v2h-2v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6H2V4h5zM6 6v14h12V6H6zm3 3h2v8H9V9zm4 0h2v8h-2V9z" /></svg>
);

function Row({ field, label, products, cell }: { field: string; label: ReactNode; products: ListProduct[]; cell: (p: ListProduct) => ReactNode }) {
  return (
    <tr>
      <td className={`adfy-compare-products-table-row-0 adfy-compare-products-td-field-${field}`} data-product_id="0"><div className="adfy-compare-products-table-row-content">{label}</div></td>
      {products.map((p, i) => (
        <td key={p.id} className={`adfy-compare-products-table-row-${i + 1} adfy-compare-products-td-field-${field}`} data-product_id={p.id}>
          <div className="adfy-compare-products-table-row-content">{cell(p)}</div>
        </td>
      ))}
    </tr>
  );
}

function Atc({ p }: { p: ListProduct }) {
  const [qty, setQty] = useState(1);
  if (p.inStock && p.variable) return <Link className="button kg-atc__button" href={p.path}>Select options</Link>;
  if (!p.inStock) return <span className="button kg-atc__button kg-atc__button--oos" aria-disabled="true">Out of Stock</span>;
  return (
    <p className="product woocommerce add_to_cart_inline">
      <span className="kg-atc kg-atc--simple">
        <span className="kg-atc__qty quantity">
          <input type="number" className="kg-atc__qty-input" value={qty} min={1} max={p.maxQty} step={1} inputMode="numeric" aria-label="Quantity" onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} />
        </span>
        <button type="button" className="button kg-atc__button kg-atc__add" onClick={() => addToCart(p.id, qty)}><AddingLabel addKey={p.id}>Add to cart</AddingLabel></button>
      </span>
    </p>
  );
}

// /compare-products/ : one column per product
export default function ComparePage() {
  const ids = useList(compareStore);
  const { products, loading } = useListProducts(ids);

  // WP: none or a single product is not a comparison
  if (ids.length < 2) return <div id="addonify-compare-products-comparison-table-on-page"><div className="kg-compare-info" role="status">More than one products required for comparison.</div></div>;
  if (loading && products.length === 0) return <div role="status" aria-label="Loading comparison" style={{ minHeight: 300 }} />;

  const dash = (v: string) => v || "-";
  return (
    <div id="addonify-compare-products-comparison-table-on-page">
      <div id="addonify-compare-products-table-wrapper">
        <p id="addonify-compare-products-notice" className="addonify-compare-products-notice" />
        <table id="addonify-compare-products-table" className="addonify-compare-products-table has-header">
          <tbody>
            <Row field="remove_button" label="" products={products} cell={(p) => (
              <button className="addonify-remove-compare-products addonify-compare-table-remove-btn" aria-label={`Remove ${p.name}`} onClick={() => compareStore.remove(p.id)}><Trash /></button>
            )} />
            <Row field="title" label="Title" products={products} cell={(p) => <Link className="product-title-link" href={p.path}>{p.name}</Link>} />
            <Row field="image" label="Image" products={products} cell={(p) => (
              <Link href={p.path}><Image src={wpImageOr(p.image)} alt={p.name} width={150} height={150} sizes="150px" /></Link>
            )} />
            <Row field="price" label="Price" products={products} cell={(p) => <span className="price"><span className="woocommerce-Price-amount amount">{euro(p.price)}</span></span>} />
            <Row field="description" label="Description" products={products} cell={(p) => dash(p.description)} />
            <Row field="weight" label="Weight" products={products} cell={(p) => dash(p.weight)} />
            <Row field="dimensions" label="Dimensions" products={products} cell={(p) => dash(p.dimensions)} />
            <Row field="attribute_id_8" label="Brand" products={products} cell={(p) => dash(p.brand)} />
            <Row field="additional_information" label="Additional Information" products={products} cell={(p) => dash(p.extra)} />
            <Row field="add_to_cart_button" label="Action" products={products} cell={(p) => <Atc p={p} />} />
          </tbody>
        </table>
      </div>
    </div>
  );
}
