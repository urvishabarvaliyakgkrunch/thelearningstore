// src/components/product/RelatedProducts.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { euro } from "@/lib/html";
import { wpImage } from "@/lib/wpUrl";
import type { Product } from "@/types/shop";

type Props = { related: Product[]; bought: Product[] };

function Card({ p }: { p: Product }) {
  return (
    <article className="tls-product-card kg-sp-related__card">
      <div className="tls-product-card__image">
        <Link href={p.path}>
          {p.image && <Image src={wpImage(p.image.thumbnail)} alt={p.name} width={300} height={300} sizes="240px" />}
        </Link>
      </div>
      <div className="tls-product-card__body">
        <Link className="tls-product-card__name" href={p.path}>{p.name}</Link>
        <div className="tls-product-card__price">
          <span className="tls-product-card__price-normal"><span className="woocommerce-Price-amount amount">{euro(p.price)}</span></span>
        </div>
        <div className="tls-product-card__footer">
          {p.inStock ? (
            <AddToCartButton productId={p.id} className="tls-product-card__cart add_to_cart_button ajax_add_to_cart" label={<span>Add to Cart</span>} />
          ) : (
            <button type="button" className="tls-product-card__cart tls-product-card__cart--oos" disabled>Out Of Stock</button>
          )}
        </div>
      </div>
    </article>
  );
}

// "Related Products" / "People Also Bought" tabs under the product
export default function RelatedProducts({ related, bought }: Props) {
  const [tab, setTab] = useState<"related" | "bought">("related");
  const tabs = [["related", "Related Products", related], ["bought", "People Also Bought", bought]] as const;
  return (
    <section className="kg-sp-related">
      <div className="kg-sp-related__tabs" role="tablist" aria-label="Related products">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={`kg-sp-related__tab${tab === key ? " is-active" : ""}`} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {tabs.map(([key, , list]) => (
        <div key={key} className={`kg-sp-related__panel${tab === key ? " is-active" : ""}`} role="tabpanel" hidden={tab !== key}>
          <div className="kg-sp-related__grid">{list.map((p) => <Card key={p.id} p={p} />)}</div>
        </div>
      ))}
    </section>
  );
}
