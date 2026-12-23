// src/components/cart/AddToCartButton.tsx
"use client";

import type { ReactNode } from "react";
import { useCart } from "@/hooks/useCart";
import { addToCart } from "@/store/cartStore";

type Props = { productId: number; quantity?: number; className: string; label?: ReactNode; ariaLabel?: string };

// Add button; disabled while the cart request runs (same width, no jump)
export default function AddToCartButton({ productId, quantity = 1, className, label = "Add to Cart", ariaLabel }: Props) {
  const { busy } = useCart();
  return (
    <button type="button" className={className} disabled={busy} aria-label={ariaLabel} onClick={() => addToCart(productId, quantity)}>
      {label}
    </button>
  );
}
