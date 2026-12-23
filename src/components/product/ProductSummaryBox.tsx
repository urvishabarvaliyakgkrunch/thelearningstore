// src/components/product/ProductSummaryBox.tsx
"use client";

import { useState } from "react";
import CompareButton from "@/components/lists/CompareButton";
import WishlistButton from "@/components/lists/WishlistButton";
import { useCart } from "@/hooks/useCart";
import { addToCart } from "@/store/cartStore";
import type { Product } from "@/types/shop";

// Quantity + add to cart, wishlist/compare row, share links
export default function ProductSummaryBox({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const { busy } = useCart();
  return (
    <>
      {product.inStock && (
        <form className="cart" onSubmit={(e) => { e.preventDefault(); addToCart(product.id, qty); }}>
          <div className="quantity">
            <label className="screen-reader-text" htmlFor="quantity">{product.name} quantity</label>
            <input type="number" id="quantity" className="input-text qty text" name="quantity" value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} aria-label="Product quantity" min={1} step={1} inputMode="numeric" autoComplete="off" />
          </div>
          <button type="submit" className="single_add_to_cart_button button alt" disabled={busy}>Add to cart</button>
        </form>
      )}
      <div className="kg-sp-inline-actions">
        <div className="kg-sp-inline-actions__wishlist kg-action-tooltip" data-tooltip="Add to Wish List" aria-label="Add to Wish List">
          <WishlistButton productId={product.id} />
          <span className="kg-sp-inline-actions__button-text"> Add to wishlist </span>
        </div>
        <div className="kg-sp-inline-actions__compare kg-action-tooltip" data-tooltip="Compare this Product" aria-label="Compare this Product">
          <CompareButton productId={product.id} className="button addonify-cp-button addonify-cp-shortcode-button icon-position-left" />
          <span className="kg-sp-inline-actions__button-text">Compare this Product</span>
        </div>
      </div>
      <div className="kg-sp-share a2a_kit a2a_kit_size_32 a2a_default_style">
        {[["facebook", "facebook-f"], ["x", "x-twitter"], ["pinterest", "pinterest-p"], ["whatsapp", "whatsapp"]].map(([k, icon]) => (
          <a key={k} className={`a2a_button_${k}`} href="#share" aria-label={`Share on ${k}`}><i className={`fab fa-${icon}`} aria-hidden="true" /></a>
        ))}
      </div>
    </>
  );
}
