// src/components/cart/CartSync.tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { addItems, clearCartToken } from "@/lib/cartApi";
import { clearSavedCart } from "@/lib/cartSnapshot";
import { readSavedCart } from "@/lib/cartSnapshot";
import { SNAPSHOT_FRESH_MS, cartChannel, forgetCart, getState, loadCart, needsLiveCart, receiveCart } from "@/store/cartStore";
import type { Cart } from "@/types/cart";

type Line = { id: number; qty: number; variation: { attribute: string; value: string }[] };

const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");
const WAS_IN = "tls_was_logged_in"; // localStorage: this browser had a login before (so a login / logout can be noticed)
const sig = (s: { id: number; variation: { attribute: string; value: string }[] }) => `${s.id}|${s.variation.map((v) => `${v.attribute}=${v.value}`).join(",")}`;
const lines = (): Line[] => getState().cart.items.map((i) => ({ id: i.id, qty: i.quantity, variation: i.variation }));

// A logged-in customer uses their OWN WooCommerce cart (same as the WP shop, see api/cart route), so nothing is saved here any more.
// Login: items the visitor had as a guest are added to the customer cart once. Logout: the browser forgets its cart.
// Renders nothing.
// Login / logout of this browser since this tab last looked: logout = forget the cart (no WP call), login = the customer cart
// (+ the guest items). Cheap (a cookie + localStorage read), so it runs on every page change, when the tab is shown again and when
// the login cookie changes: the logout redirect stays on /my-account/, so a page change alone missed it (old items in the mini cart).
function checkLogin() {
  if (!loggedIn()) {
    if (localStorage.getItem(WAS_IN)) {
      localStorage.removeItem(WAS_IN);
      forgetCart();
    }
    return;
  }
  if (localStorage.getItem(WAS_IN)) return;
  localStorage.setItem(WAS_IN, "1");
  const guest = getState().ready ? lines() : []; // the guest cart still in memory right after a soft login
  clearCartToken(); // the guest token must never be used for the customer
  clearSavedCart();
  (async () => {
    await loadCart(true); // the customer cart
    const have = new Set(lines().map(sig));
    const missing = guest.filter((x) => !have.has(sig(x)));
    if (!missing.length) return;
    // all guest items in ONE call (Store API batch); out of stock / removed products are simply left out
    try {
      await addItems(missing.map((g) => ({ id: g.id, quantity: g.qty, variation: g.variation })));
    } catch {
      // some or all were refused: the cart is read again below
    }
    await loadCart(true);
  })();
}

type CookieWatch = { addEventListener(t: "change", f: () => void): void; removeEventListener(t: "change", f: () => void): void };

export default function CartSync() {
  const pathname = usePathname();
  useEffect(checkLogin, [pathname]);

  // The login cookie changed in this browser (logout / login here or in another tab); browsers without cookieStore: when shown again
  useEffect(() => {
    const watch = (window as unknown as { cookieStore?: CookieWatch }).cookieStore;
    const onShow = () => document.visibilityState === "visible" && checkLogin();
    watch?.addEventListener("change", checkLogin);
    document.addEventListener("visibilitychange", onShow);
    return () => {
      watch?.removeEventListener("change", checkLogin);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);

  // Same browser, other tab changed the cart: that tab sends the new cart along, so no tab asks WordPress for it (host 429s)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tabs = cartChannel();
    const onCart = (e: MessageEvent<Cart>) => {
      if (receiveCart(e.data)) return;
      // both tabs changed the cart at the same moment: which answer is the newer one is unknown, so read it once
      clearTimeout(timer);
      timer = setTimeout(() => loadCart(true), 1500);
    };
    // Changes made in this browser arrive above. A change made somewhere else (WP admin, the WP shop, another device) is read when the
    // tab is shown / focused again: on the cart + checkout page when the cart is 10 s old, elsewhere when it is 5 minutes old (host 429s),
    // and while the cart / checkout page stays open and visible every 30 s. Never while the customer is changing the cart right now.
    const age = () => Date.now() - (readSavedCart()?.at ?? 0);
    const reread = (maxAge: number) => {
      if (document.visibilityState !== "visible" || getState().busy || !getState().ready) return;
      if (age() > maxAge) void loadCart(true);
    };
    const onShow = () => reread(needsLiveCart() ? 10_000 : SNAPSHOT_FRESH_MS);
    const poll = setInterval(() => needsLiveCart() && reread(25_000), 30_000);
    tabs?.addEventListener("message", onCart);
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      tabs?.removeEventListener("message", onCart);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, []);

  return null;
}
