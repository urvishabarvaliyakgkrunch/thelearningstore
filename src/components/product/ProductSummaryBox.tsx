// src/components/product/ProductSummaryBox.tsx
"use client";

import { useState } from "react";
import AddingLabel from "@/components/cart/AddingLabel";
import CompareButton from "@/components/lists/CompareButton";
import WishlistButton from "@/components/lists/WishlistButton";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { addToCart } from "@/store/cartStore";
import type { Product } from "@/types/shop";
import ShareIcons from "./ShareIcons";

// Quantity + add to cart, wishlist/compare row, share links
export default function ProductSummaryBox({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  // like WooCommerce: stock for only 1 = nothing to choose, so no quantity box (and never more than the stock)
  const max = product.maxQty ?? 9999;
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${product.path}`;
  const { busy } = useCart();
  const ready = useHydrated(); // before React runs, a click would do a native form submit (reload, nothing added)
  return (
    <>
      {product.inStock && !product.variable && (
        <form className="cart" onSubmit={(e) => { e.preventDefault(); addToCart(product.id, Math.min(qty, max)); }}>
          {max > 1 && (
            <div className="quantity">
              <label className="screen-reader-text" htmlFor="quantity">{product.name} quantity</label>
              <input type="number" id="quantity" className="input-text qty text" name="quantity" value={qty} onChange={(e) => setQty(Math.min(max, Math.max(1, Number(e.target.value) || 1)))} aria-label="Product quantity" min={1} max={max} step={1} inputMode="numeric" autoComplete="off" />
              <div className="kg-qty-nav">
              <button type="button" className="kg-qty-nav__btn kg-qty-nav__btn--up" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(max, q + 1))}>
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 7.5 6 4l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <button type="button" className="kg-qty-nav__btn kg-qty-nav__btn--down" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
            </div>
          )}
          <button type="submit" className="single_add_to_cart_button button alt" disabled={busy || !ready} aria-busy={!ready || undefined}><AddingLabel addKey={product.id}>Add to cart</AddingLabel></button>
        </form>
      )}
      <div className="kg-sp-inline-actions">
        <div className="kg-sp-inline-actions__wishlist kg-action-tooltip" data-tooltip="Add to Wish List" aria-label="Add to Wish List">
          <WishlistButton productId={product.id} name={product.name} image={product.images[0]?.src ?? null} />
          <span className="kg-sp-inline-actions__button-text"> Add to wishlist </span>
        </div>
        <div className="kg-sp-inline-actions__compare kg-action-tooltip" data-tooltip="Compare this Product" aria-label="Compare this Product">
          <CompareButton productId={product.id} className="button addonify-cp-button addonify-cp-shortcode-button icon-position-left" />
          <span className="kg-sp-inline-actions__button-text">Compare this Product</span>
        </div>
      </div>
      <ShareIcons url={url} title={product.name} />
    </>
  );
}
