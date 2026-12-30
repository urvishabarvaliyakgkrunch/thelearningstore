// src/components/lists/WishlistButton.tsx
"use client";

import { useList } from "@/hooks/useList";
import { isLoggedIn } from "@/lib/loggedIn";
import { wishlistStore } from "@/store/listStore";
import { wishlistPopup } from "@/store/wishlistPopup";
import { wishlistToast } from "@/store/wishlistToast";

// Heart button (same classes as the WPC wishlist button, so the theme CSS applies).
// Like the WP shop: only logged-in customers can use the wishlist, guests get the login popup.
export default function WishlistButton({ productId, name, image, className = "" }: { productId: number; name?: string; image?: string | null; className?: string }) {
  const added = useList(wishlistStore).includes(productId);
  return (
    <button
      type="button"
      aria-label={added ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={added}
      className={`woosw-btn woosw-btn-${productId} woosw-btn-has-icon woosw-btn-icon-only inline-flex items-center${added ? " woosw-btn-added woosw-added" : ""} ${className}`.trim()}
      onClick={() => {
        if (!isLoggedIn()) return wishlistPopup.show();
        wishlistStore.toggle(productId);
        if (!added && name) wishlistToast.show(name, image ?? null);
      }}
    >
      <span className={`woosw-btn-icon m-0 ${added ? "woosw-icon-6" : "woosw-icon-5"}`} />
    </button>
  );
}
