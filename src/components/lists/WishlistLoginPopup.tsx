// src/components/lists/WishlistLoginPopup.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useEffect, useSyncExternalStore } from "react";
import { wishlistPopup } from "@/store/wishlistPopup";
import { POP_BOT, POP_BOT_INNER, POP_CLOSE, POP_CONTENT_CLOSED, POP_CONTENT_OPEN, POP_CONTINUE, POP_COUNT, POP_INNER, POP_MID, POP_MSG, POP_NOTICE, POP_NOTICE_LINK, POP_OPEN, POP_PAGE, POP_CLOSED, POP_ROOT, POP_TOP } from "./wishlistStyles";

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
    <div id="woosw_wishlist" className={`woosw-popup woosw-popup-center ${POP_ROOT} ${open ? `woosw-show ${POP_OPEN}` : POP_CLOSED}`} onClick={(e) => e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("woosw-popup-inner") ? wishlistPopup.hide() : undefined} aria-hidden={!open}>
      <div className={`woosw-popup-inner ${POP_INNER}`}>
        <div className={open ? POP_CONTENT_OPEN : POP_CONTENT_CLOSED} role="dialog" aria-label="Wishlist">
          <div className={POP_TOP}>
            <span>Wishlist</span>
            <span className={POP_COUNT}><span>0</span></span>
            <span className={POP_CLOSE} role="button" tabIndex={0} aria-label="Close" onClick={wishlistPopup.hide} onKeyDown={(e) => e.key === "Enter" && wishlistPopup.hide()} />
          </div>
          <div className={POP_MID}>
            <div className={POP_MSG}>There are no products on the Wishlist!</div>
          </div>
          <div className={POP_BOT}>
            <div className={POP_BOT_INNER}>
              <Link className={POP_PAGE} href="/wishlist/" onClick={wishlistPopup.hide}>Open wishlist page</Link>
              <Link className={POP_CONTINUE} href="/shop/" onClick={wishlistPopup.hide}>Continue shopping</Link>
            </div>
            <div className={POP_NOTICE}>
              Please <Link className={POP_NOTICE_LINK} href="/my-account/" onClick={wishlistPopup.hide}>log in</Link> to use the Wishlist!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
