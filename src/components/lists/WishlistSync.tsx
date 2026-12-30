// src/components/lists/WishlistSync.tsx
"use client";

import { useEffect, useRef } from "react";
import { wishlistStore } from "@/store/listStore";

// The wishlist belongs to the logged-in customer: WP (WPC Smart Wishlist list) is the truth, the browser list is a cache of it,
// so the SAME customer sees the SAME list on every browser / device, and a change made in WP shows here (and the other way round).
// - Hearts are sent to WP as small changes (add / remove), never as "this is the whole list": an old or empty browser copy can not wipe it.
// - A change not saved yet is kept in `tls_wl_pending` (survives reload / logout) and is sent again until WP says OK.
// - The list is read again on login, on page load (every 5 minutes at most), when the tab gets focus, and when the wishlist page opens.
// Renders nothing.

const OWNER_KEY = "tls_wl_owner"; // localStorage: whose list is in the browser right now
const SYNCED_KEY = "tls_wl_synced"; // localStorage: when the browser list was last read from / saved to WP (ms)
const PENDING_KEY = "tls_wl_pending"; // localStorage: {add:[ids], remove:[ids]} not saved in WP yet
const FRESH_MS = 5 * 60 * 1000;
const URL = "/api/account/wishlist/";

type Pending = { add: number[]; remove: number[] };
const EMPTY: Pending = { add: [], remove: [] };

const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");
// Cookie set at login (hash of the session token, gone at logout): tells WHICH login this browser has
const owner = () => (loggedIn() ? document.cookie.split("; ").find((c) => c.startsWith("tls_wl_owner="))?.slice(13) || "legacy" : "");

const readPending = (): Pending => {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null") as Partial<Pending> | null;
    return { add: Array.isArray(p?.add) ? p.add : [], remove: Array.isArray(p?.remove) ? p.remove : [] };
  } catch {
    return EMPTY;
  }
};
const writePending = (p: Pending) => (p.add.length || p.remove.length ? localStorage.setItem(PENDING_KEY, JSON.stringify(p)) : localStorage.removeItem(PENDING_KEY));
const isEmpty = (p: Pending) => !p.add.length && !p.remove.length;
// WP list + the changes WP does not know yet
const withPending = (ids: number[], p: Pending) => [...ids.filter((i) => !p.remove.includes(i)), ...p.add.filter((i) => !ids.includes(i))].slice(-100);

let quiet = false; // our own writes into the store are not hearts
const showList = (ids: number[]) => {
  if (ids.join() === wishlistStore.get().join()) return;
  quiet = true;
  wishlistStore.set(ids);
  quiet = false;
};
const stamp = () => localStorage.setItem(SYNCED_KEY, String(Date.now()));

// Send the unsaved changes to WP. keepalive: the request still finishes when the page is closed or the customer logs out.
export async function flushWishlist(keepalive = false): Promise<void> {
  const sent = readPending();
  if (isEmpty(sent) || !loggedIn()) return;
  try {
    const r = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sent), keepalive });
    if (!r.ok) return; // stays pending, sent again next time
    const { ids } = (await r.json()) as { ids: number[] };
    const now = readPending();
    const left = { add: now.add.filter((i) => !sent.add.includes(i)), remove: now.remove.filter((i) => !sent.remove.includes(i)) };
    writePending(left);
    showList(withPending(ids, left));
    stamp();
  } catch {
    /* offline: stays pending */
  }
}

// Read the list from WP. force = even when it was read a moment ago. Resolves true when the browser list is now WP's list.
let reading: Promise<boolean> | null = null; // one read at a time: the layout and the wishlist page ask in the same moment
export function refreshWishlist(force = true): Promise<boolean> {
  if (reading) return reading;
  const p = readWishlist(force);
  reading = p;
  const done = () => { if (reading === p) reading = null; };
  p.then(done, done);
  return p;
}

async function readWishlist(force: boolean): Promise<boolean> {
  const cur = owner();
  if (!cur) return false;
  const same = localStorage.getItem(OWNER_KEY) === cur;
  if (!force && same && Date.now() - Number(localStorage.getItem(SYNCED_KEY)) < FRESH_MS) return true;
  const res = await fetch(URL, { cache: "no-store" }).catch(() => null);
  if (!res || !res.ok || owner() !== cur) return false; // failed (the browser list stays as it is), or another customer logged in meanwhile
  const { ids } = (await res.json()) as { ids: number[] };
  if (!same) writePending(EMPTY); // changes of another customer never go to this one
  localStorage.setItem(OWNER_KEY, cur);
  const pending = readPending();
  showList(withPending(ids, pending));
  stamp();
  if (!isEmpty(pending)) await flushWishlist();
  return true;
}

export default function WishlistSync() {
  const seen = useRef<string | null>(null);

  // Runs after every render of the layout (also after a login / logout redirect); works only when the login changed
  useEffect(() => {
    const cur = owner();
    if (seen.current === cur) return;
    seen.current = cur;
    if (!cur) {
      // logged out: the browser list is emptied, so the next customer never sees it (this customer's list stays in WP)
      if (localStorage.getItem(OWNER_KEY)) {
        localStorage.removeItem(OWNER_KEY);
        localStorage.removeItem(SYNCED_KEY);
        localStorage.removeItem(PENDING_KEY);
        showList([]);
      }
      return;
    }
    void refreshWishlist(false);
  });

  useEffect(() => {
    let prev = wishlistStore.get();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // a heart: remember it as a change and send it after a short pause (one request for a burst of clicks)
    const unsub = wishlistStore.subscribe((otherTab) => {
      const now = wishlistStore.get();
      const before = prev;
      prev = now;
      if (quiet || otherTab || !loggedIn()) return; // other tabs save their own hearts
      const p = readPending();
      for (const id of now.filter((i) => !before.includes(i))) {
        p.remove = p.remove.filter((x) => x !== id);
        if (!p.add.includes(id)) p.add = [...p.add, id];
      }
      for (const id of before.filter((i) => !now.includes(i))) {
        p.add = p.add.filter((x) => x !== id);
        if (!p.remove.includes(id)) p.remove = [...p.remove, id];
      }
      writePending(p);
      clearTimeout(timer);
      timer = setTimeout(() => void flushWishlist(), 400);
    });
    const wake = () => document.visibilityState === "visible" && loggedIn() && void refreshWishlist(false); // changes made in WP meanwhile
    const leave = () => void flushWishlist(true);
    // the wishlist page stays open and visible: look again every 5 minutes (a change made in another browser / in WP shows without a reload)
    const poll = setInterval(() => location.pathname.includes("wishlist") && wake(), 30_000);
    window.addEventListener("focus", wake);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pagehide", leave);
    return () => {
      unsub();
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener("focus", wake);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pagehide", leave);
    };
  }, []);

  return null;
}
