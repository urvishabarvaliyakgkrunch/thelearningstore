// src/components/cart/CartNotice.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { wpImageOr } from "@/lib/wpUrl";
import { hideNotice } from "@/store/cartStore";

// Top-right "Success: You have added ... to your shopping cart!" card after every add to cart (same as the WP shop, kg-cart-notice)
export default function CartNotice() {
  const { notice, addError } = useCart();
  const [shown, setShown] = useState<number | null>(null); // seq of the notice that is faded in

  useEffect(() => {
    if (!notice) return;
    const show = requestAnimationFrame(() => setShown(notice.seq));
    const timer = setTimeout(() => setShown(null), 7000);
    const clear = setTimeout(hideNotice, 7300);
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(timer);
      clearTimeout(clear);
    };
  }, [notice]);

  // A refused add (not enough stock ...): same corner, red card, stays a bit longer
  const [errShown, setErrShown] = useState<number | null>(null);
  useEffect(() => {
    if (!addError) return;
    const show = requestAnimationFrame(() => setErrShown(addError.seq));
    const timer = setTimeout(() => setErrShown(null), 9000);
    const clear = setTimeout(hideNotice, 9300);
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(timer);
      clearTimeout(clear);
    };
  }, [addError]);

  const close = () => {
    setShown(null);
    setTimeout(hideNotice, 280);
  };

  return (
    <div id="kg-cart-notice-root" aria-live="polite">
      {addError ? (
        <div key={`e${addError.seq}`} className={`kg-cart-notice kg-cart-notice--error${errShown === addError.seq ? " is-visible" : ""}`} role="alert">
          <button type="button" className="kg-cart-notice__close" aria-label="Close" onClick={close}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
          <div className="kg-cart-notice__main">
            <i className="fa-solid fa-circle-exclamation kg-cart-notice__erricon" aria-hidden="true" />
            <p className="kg-cart-notice__msg">{addError.message}</p>
          </div>
        </div>
      ) : null}
      {notice ? (
        <div key={notice.seq} className={`kg-cart-notice${shown === notice.seq ? " is-visible" : ""}`} role="status">
          <button type="button" className="kg-cart-notice__close" aria-label="Close" onClick={close}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
          <div className="kg-cart-notice__main">
            <Image className="kg-cart-notice__thumb" src={wpImageOr(notice.image)} alt="" width={64} height={64} sizes="64px" />
            <div className="kg-cart-notice__text">
              <div className="kg-cart-notice__title">{notice.name}</div>
              <p className="kg-cart-notice__msg">
                Success: You have added <Link className="kg-cart-notice__link" href={notice.path}>{notice.name}</Link> to your <Link className="kg-cart-notice__link" href="/cart/">shopping cart</Link>!
              </p>
            </div>
          </div>
          <div className="kg-cart-notice__actions">
            <Link className="kg-cart-notice__btn kg-cart-notice__btn--cart" href="/cart/" onClick={close}>
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
              <span>VIEW CART</span>
            </Link>
            <Link className="kg-cart-notice__btn kg-cart-notice__btn--checkout" href="/checkout/" onClick={close}>
              <span>CHECKOUT SECURELY</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
