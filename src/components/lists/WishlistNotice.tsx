// src/components/lists/WishlistNotice.tsx
"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { wpImageOr } from "@/lib/wpUrl";
import { wishlistToast } from "@/store/wishlistToast";

// Top-right "<product> has been added to Wishlist." card (reuses the cart notice look)
export default function WishlistNotice() {
  const notice = useSyncExternalStore(wishlistToast.subscribe, wishlistToast.get, wishlistToast.getServer);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    if (!notice) return;
    const show = requestAnimationFrame(() => setShown(notice.seq));
    const timer = setTimeout(() => setShown(null), 4000);
    const clear = setTimeout(wishlistToast.hide, 4300);
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(timer);
      clearTimeout(clear);
    };
  }, [notice]);

  const close = () => {
    setShown(null);
    setTimeout(wishlistToast.hide, 280);
  };

  return (
    <div id="kg-wish-notice-root" aria-live="polite">
      {notice ? (
        <div key={notice.seq} className={`kg-cart-notice kg-wish-notice${shown === notice.seq ? " is-visible" : ""}`} role="status">
          <button type="button" className="kg-cart-notice__close" aria-label="Close" onClick={close}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
          <div className="kg-cart-notice__main">
            <Image className="kg-cart-notice__thumb" src={wpImageOr(notice.image)} alt="" width={64} height={64} sizes="64px" />
            <div className="kg-cart-notice__text">
              <div className="kg-cart-notice__title">{notice.name}</div>
              <p className="kg-cart-notice__msg">has been added to Wishlist.</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
