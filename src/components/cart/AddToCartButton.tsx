// src/components/cart/AddToCartButton.tsx
"use client";

import type { ReactNode } from "react";
import AddingLabel from "@/components/cart/AddingLabel";
import { useCart } from "@/hooks/useCart";
import { openQuickView } from "@/store/quickViewStore";
import type { QuickViewData } from "@/types/shop";
import { addToCart } from "@/store/cartStore";

type Props = { productId: number; quantity?: number; className: string; label?: ReactNode; ariaLabel?: string; options?: QuickViewData };

// Add button; disabled while the cart request runs (same width, no jump)
export default function AddToCartButton({ productId, quantity = 1, className, label = "Add to Cart", ariaLabel, options }: Props) {
  const { busy } = useCart();
  return (
    <button type="button" className={className} disabled={busy} aria-label={ariaLabel} onClick={() => (options ? openQuickView(options) : addToCart(productId, quantity))}>
      {options ? label : <AddingLabel addKey={productId}>{label}</AddingLabel>}
    </button>
  );
}
