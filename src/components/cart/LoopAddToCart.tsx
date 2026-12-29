// src/components/cart/LoopAddToCart.tsx
"use client";

import { useState } from "react";
import AddingLabel from "@/components/cart/AddingLabel";
import { useCart } from "@/hooks/useCart";
import { openSelectOptions } from "@/components/shop/SelectOptionsModal";
import { addToCart } from "@/store/cartStore";
import type { QuickViewData } from "@/types/shop";

// Quantity box + "Add to cart" of a shop grid item
export default function LoopAddToCart({ productId, inStock, options, maxQty = 9999 }: { productId: number; inStock: boolean; options?: QuickViewData; maxQty?: number }) {
  const [qty, setQty] = useState(1);
  const { busy } = useCart();
  // Variable product: "Select Option" opens the qty-per-choice popup (same as the WP shop grid, kg-shop-quick-cart)
  if (options) {
    return (
      <span className="kg-atc kg-atc--variable">
        {inStock ? <button type="button" className="button kg-atc__button kg-atc__select" onClick={() => openSelectOptions({ id: options.id, name: options.name })}>Select Option</button> : <span className="button kg-atc__button kg-atc__button--oos" aria-disabled="true">Out of Stock</span>}
      </span>
    );
  }
  return (
    <span className="kg-atc kg-atc--simple">
      {/* like WooCommerce: only 1 in stock = nothing to choose, no quantity box */}
      {maxQty > 1 && (
        <span className="kg-atc__qty quantity">
          <input type="number" className="kg-atc__qty-input" value={qty} min={1} max={maxQty} step={1} inputMode="numeric" aria-label="Quantity" disabled={!inStock} onChange={(e) => setQty(Math.min(maxQty, Math.max(1, Number(e.target.value) || 1)))} />
        </span>
      )}
      {inStock ? (
        <button type="button" className="button kg-atc__button kg-atc__add" disabled={busy} onClick={() => addToCart(productId, Math.min(qty, maxQty))}><AddingLabel addKey={productId}>Add to cart</AddingLabel></button>
      ) : (
        <span className="button kg-atc__button kg-atc__button--oos" aria-disabled="true">Out of Stock</span>
      )}
    </span>
  );
}
