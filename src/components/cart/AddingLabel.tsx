// src/components/cart/AddingLabel.tsx
"use client";

import type { ReactNode } from "react";
import { useCart } from "@/hooks/useCart";

// Button text that turns into a small spinner in the CENTRE of the button while this button's "add to cart" runs.
// The text stays in place (hidden), so the button never changes size. addKey = product id (or "variations").
export default function AddingLabel({ addKey, children }: { addKey: string | number; children: ReactNode }) {
  const { addingKey } = useCart();
  const on = addingKey === String(addKey);
  return (
    <>
      <span style={on ? { visibility: "hidden" } : undefined}>{children}</span>
      {on ? <span className="tls-atc-spin" role="status" aria-label="Adding to cart" /> : null}
    </>
  );
}
