// src/components/cart/CartSync.tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { addItem, clearCartToken } from "@/lib/cartApi";
import { clearSavedCart } from "@/lib/cartSnapshot";
import { getState, loadCart } from "@/store/cartStore";

type Line = { id: number; qty: number; variation: { attribute: string; value: string }[] };

const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");
const WAS_IN = "tls_was_logged_in"; // localStorage: this browser had a login before (so a login / logout can be noticed)
const sig = (s: { id: number; variation: { attribute: string; value: string }[] }) => `${s.id}|${s.variation.map((v) => `${v.attribute}=${v.value}`).join(",")}`;
const lines = (): Line[] => getState().cart.items.map((i) => ({ id: i.id, qty: i.quantity, variation: i.variation }));

// A logged-in customer uses their OWN WooCommerce cart (same as the WP shop, see api/cart route), so nothing is saved here any more.
// Login: items the visitor had as a guest are added to the customer cart once. Logout: the browser forgets its cart.
// Renders nothing.
export default function CartSync() {
  const pathname = usePathname();
  useEffect(() => {
    if (!loggedIn()) {
      if (localStorage.getItem(WAS_IN)) {
        localStorage.removeItem(WAS_IN);
        clearCartToken();
        clearSavedCart();
        loadCart(true);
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
      let added = false;
      for (const g of guest.filter((x) => !have.has(sig(x)))) {
        try {
          await addItem(g.id, g.qty, g.variation);
          added = true;
        } catch {
          // out of stock / removed product: skip it
        }
      }
      if (added) await loadCart(true);
    })();
  }, [pathname]);

  return null;
}
