// src/components/lists/CompareButton.tsx
"use client";

import { useList } from "@/hooks/useList";
import { compareStore } from "@/store/listStore";

const Icon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path fill="none" d="M0 0h24v24H0z" />
    <path d="M16 16v-4l5 5-5 5v-4H4v-2h12zM8 2v3.999L20 6v2H8v4L3 7l5-5z" />
  </svg>
);

// Compare button (same classes as the Addonify button)
export default function CompareButton({ productId, className = "button addonify-cp-button icon-position-left" }: { productId: number; className?: string }) {
  const added = useList(compareStore).includes(productId);
  return (
    <button type="button" aria-label="Compare" aria-pressed={added} data-product_id={productId} className={`${className}${added ? " added" : ""}`} onClick={() => compareStore.toggle(productId)}>
      <span className="addonify-cp-icon"><Icon /></span>
    </button>
  );
}
