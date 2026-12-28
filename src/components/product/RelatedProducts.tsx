// src/components/product/RelatedProducts.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { useEffect, useState } from "react";
import CompareButton from "@/components/lists/CompareButton";
import WishlistButton from "@/components/lists/WishlistButton";
import QuickViewButton from "@/components/quickview/QuickViewButton";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { euro } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import type { Product } from "@/types/shop";

type Props = { pool: Product[] };

const Mag = () => (
  <svg className="kg-qv-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
    <path d="M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

function Card({ p, eager }: { p: Product; eager?: boolean }) {
  return (
    <article className="tls-product-card kg-sp-related__card">
      <div className="tls-product-card__image">
        <span className="tls-product-card__quickview-wrap">
          <QuickViewButton tooltip className="button adfy-quick-view-button addonify-qvm-button tls-product-card__quickview" data={{ id: p.id, name: p.name, path: p.path, image: p.image?.src ?? null, price: p.price, regularPrice: p.regularPrice, onSale: p.onSale, exTax: p.exTax, inStock: p.inStock, description: p.description || p.shortDescription, variable: p.variable, maxQty: p.maxQty }}>
            <span className="icon"><Mag /></span>
          </QuickViewButton>
        </span>
        <Link href={p.path}>
          <Image className="kg-thumb-crop" src={wpImageOr(p.image?.src)} alt={p.name} width={300} height={300} sizes="(max-width: 760px) 100vw, 300px" loading={eager ? "eager" : "lazy"} />
        </Link>
      </div>
      <div className="tls-product-card__body">
        <Link className="tls-product-card__name" href={p.path}>{p.name}</Link>
        <div className="tls-product-card__price">
          <span className="tls-product-card__price-normal"><span className="woocommerce-Price-amount amount">{euro(p.price)}</span></span>
        </div>
        <div className="tls-product-card__footer">
          {p.inStock ? (
            <AddToCartButton productId={p.id} options={p.variable ? { id: p.id, name: p.name, path: p.path, image: p.image?.src ?? null, price: p.price, exTax: p.exTax, inStock: p.inStock, description: p.description || p.shortDescription, variable: true } : undefined} className="tls-product-card__cart add_to_cart_button ajax_add_to_cart" label={<span>Add to Cart</span>} />
          ) : (
            <button type="button" className="tls-product-card__cart tls-product-card__cart--oos" disabled>Out Of Stock</button>
          )}
          <div className="tls-product-card__actions">
            <span className="tls-product-card__action kg-sp-related__wish kg-action-tooltip" data-tooltip="Add to Wish List" aria-label="Add to Wish List"><WishlistButton productId={p.id} name={p.name} image={p.image?.src ?? null} /></span>
            <span className="tls-product-card__action kg-sp-related__compare kg-action-tooltip" data-tooltip="Compare this Product" aria-label="Compare this Product"><CompareButton productId={p.id} /></span>
          </div>
        </div>
      </div>
    </article>
  );
}

// "Related Products" / "People Also Bought" tabs under the product
export default function RelatedProducts({ pool }: Props) {
  const [tab, setTab] = useState<"related" | "bought">("related");
  // server render = first 10 of the pool; after mount shuffle it (like WP: new random 10 on every refresh)
  const [list, setList] = useState(() => pool.slice(0, 10));
  useEffect(() => {
    const a = [...pool];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    setList(a.slice(0, 10));
  }, [pool]);
  const related = list.slice(0, 5);
  const bought = list.slice(5, 10);
  const tabs = ([["related", "Related Products", related], ["bought", "People Also Bought", bought]] as const).filter(([, , list]) => list.length > 0);
  if (tabs.length === 0) return null;
  return (
    <section className="kg-sp-related">
      <div className="kg-sp-related__tabs" role="tablist" aria-label="Related products">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={`kg-sp-related__tab${(tabs.some(([k]) => k === tab) ? tab : tabs[0][0]) === key ? " is-active" : ""}`} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {tabs.map(([key, , list]) => (
        <div key={key} className={`kg-sp-related__panel${tab === key ? " is-active" : ""}`} role="tabpanel" hidden={tab !== key}>
          <div className="kg-sp-related__grid">{list.map((p, i) => <Card key={p.id} p={p} eager={i < 5} />)}</div>
        </div>
      ))}
    </section>
  );
}
