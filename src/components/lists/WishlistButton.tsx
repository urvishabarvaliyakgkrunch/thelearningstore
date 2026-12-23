// src/components/lists/WishlistButton.tsx
"use client";

import { useList } from "@/hooks/useList";
import { wishlistStore } from "@/store/listStore";

// Heart button (same classes as the WPC wishlist button, so the theme CSS applies)
export default function WishlistButton({ productId, className = "" }: { productId: number; className?: string }) {
  const added = useList(wishlistStore).includes(productId);
  return (
    <button
      type="button"
      aria-label={added ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={added}
      className={`woosw-btn woosw-btn-${productId} woosw-btn-has-icon woosw-btn-icon-only${added ? " woosw-btn-added woosw-added" : ""} ${className}`.trim()}
      onClick={() => wishlistStore.toggle(productId)}
    >
      <span className={`woosw-btn-icon ${added ? "woosw-icon-6" : "woosw-icon-5"}`} />
    </button>
  );
}
