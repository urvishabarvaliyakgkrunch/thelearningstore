// src/components/cart/LoopAddToCart.tsx
"use client";

import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { addToCart } from "@/store/cartStore";

// Quantity box + "Add to cart" of a shop grid item
export default function LoopAddToCart({ productId, inStock }: { productId: number; inStock: boolean }) {
  const [qty, setQty] = useState(1);
  const { busy } = useCart();
  return (
    <span className="kg-atc kg-atc--simple">
      <span className="kg-atc__qty quantity">
        <input type="number" className="kg-atc__qty-input" value={qty} min={1} step={1} inputMode="numeric" aria-label="Quantity" disabled={!inStock} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} />
      </span>
      {inStock ? (
        <button type="button" className="button kg-atc__button kg-atc__add" disabled={busy} onClick={() => addToCart(productId, qty)}>Add to cart</button>
      ) : (
        <span className="button kg-atc__button kg-atc__button--oos" aria-disabled="true">Out of Stock</span>
      )}
    </span>
  );
}
