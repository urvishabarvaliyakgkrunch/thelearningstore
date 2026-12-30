// src/components/lists/WishlistSync.tsx
"use client";

import { useEffect, useRef } from "react";
import { wishlistStore } from "@/store/listStore";

const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");
// Cookie set at login (hash of the session token, gone at logout): tells WHICH customer is logged in
const owner = () => (loggedIn() ? document.cookie.split("; ").find((c) => c.startsWith("tls_wl_owner="))?.slice(13) || "legacy" : "");
const OWNER_KEY = "tls_wl_owner"; // localStorage: whose list is in the browser right now

// localStorage: when WP and the browser list were last the same (ms). Within 5 minutes a page load does not read the list again
// (it was one WP call per full page load of a logged-in customer). A failed save clears it, so the next page load repairs the list.
const SYNCED_KEY = "tls_wl_synced";
const FRESH_MS = 5 * 60 * 1000;

const save = (ids: number[]) =>
  fetch("/api/account/wishlist/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) })
    .then((r) => r.ok, () => false)
    // a heart clicked while this save was running is not in WP yet: then the list does not count as saved
    .then((ok) => (ok && ids.join() === wishlistStore.get().join() ? localStorage.setItem(SYNCED_KEY, String(Date.now())) : localStorage.removeItem(SYNCED_KEY)));

// The wishlist belongs to the logged-in customer (saved in WP). The browser copy is only a cache of THEIR list:
// - login (also another customer without a page refresh): browser list is replaced by that customer's saved list
// - logout: browser list is emptied, so the next customer never sees it
// Renders nothing.
export default function WishlistSync() {
  const seen = useRef<string | null>(null);
  const ready = useRef(false);

  // Runs after every render of the layout (also after a login / logout redirect), does work only when the customer changed
  useEffect(() => {
    const cur = owner();
    if (seen.current === cur) return;
    seen.current = cur;
    ready.current = false;
    if (!cur) {
      if (localStorage.getItem(OWNER_KEY)) {
        localStorage.removeItem(OWNER_KEY);
        localStorage.removeItem(SYNCED_KEY);
        wishlistStore.set([]);
      }
      return;
    }
    const sameCustomer = localStorage.getItem(OWNER_KEY) === cur;
    if (sameCustomer && Date.now() - Number(localStorage.getItem(SYNCED_KEY)) < FRESH_MS) {
      ready.current = true;
      return;
    }
    fetch("/api/account/wishlist/", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ ids: number[] }>) : null))
      .then((saved) => {
        if (!saved || owner() !== cur) return; // failed, or the customer changed meanwhile
        const local = wishlistStore.get();
        // same customer in this browser: keep hearts added while offline; another customer: only THEIR saved list
        const merged = sameCustomer ? [...saved.ids, ...local.filter((id) => !saved.ids.includes(id))].slice(-100) : saved.ids;
        if (merged.join() !== local.join()) wishlistStore.set(merged);
        if (merged.join() !== saved.ids.join()) save(merged);
        else localStorage.setItem(SYNCED_KEY, String(Date.now()));
        localStorage.setItem(OWNER_KEY, cur);
        ready.current = true;
      });
  });

  // Every change of a logged-in customer is saved after 600 ms, only by the tab where it was made: when every open tab saved it,
  // one click with 5 tabs open was 5 WP calls (host 429s)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsub = wishlistStore.subscribe((otherTab) => {
      if (otherTab || !ready.current || !loggedIn()) return;
      clearTimeout(timer);
      localStorage.removeItem(SYNCED_KEY); // not in WP yet: leaving the page before the save must not count as saved
      timer = setTimeout(() => save(wishlistStore.get()), 600); // one save per burst of clicks
    });
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, []);

  return null;
}
