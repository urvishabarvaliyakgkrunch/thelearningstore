// src/components/lists/WishlistLoginPopup.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useEffect, useSyncExternalStore } from "react";
import { wishlistPopup } from "@/store/wishlistPopup";

// Same popup as the WP shop (WPC Smart Wishlist) shows a guest: empty wishlist + "Please log in to use the Wishlist!"
export default function WishlistLoginPopup() {
  const open = useSyncExternalStore(wishlistPopup.subscribe, wishlistPopup.get, wishlistPopup.getServer);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && wishlistPopup.hide();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div id="woosw_wishlist" className={`woosw-popup woosw-popup-center${open ? " woosw-show" : ""}`} onClick={(e) => e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("woosw-popup-inner") ? wishlistPopup.hide() : undefined} aria-hidden={!open}>
      <div className="woosw-popup-inner">
        <div className="woosw-popup-content" role="dialog" aria-label="Wishlist">
          <div className="woosw-popup-content-top">
            <span className="woosw-name">Wishlist</span>
            <span className="woosw-count-wrapper"><span className="woosw-count">0</span></span>
            <span className="woosw-popup-close" role="button" tabIndex={0} aria-label="Close" onClick={wishlistPopup.hide} onKeyDown={(e) => e.key === "Enter" && wishlistPopup.hide()} />
          </div>
          <div className="woosw-popup-content-mid">
            <div className="woosw-popup-content-mid-message">There are no products on the Wishlist!</div>
          </div>
          <div className="woosw-popup-content-bot">
            <div className="woosw-popup-content-bot-inner">
              <Link className="woosw-page" href="/wishlist/" onClick={wishlistPopup.hide}>Open wishlist page</Link>
              <Link className="woosw-continue" href="/shop/" onClick={wishlistPopup.hide}>Continue shopping</Link>
            </div>
            <div className={`woosw-notice${open ? " woosw-notice-show" : ""}`}>
              Please <Link href="/my-account/" onClick={wishlistPopup.hide} style={{ color: "inherit", textDecoration: "underline" }}>log in</Link> to use the Wishlist!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
