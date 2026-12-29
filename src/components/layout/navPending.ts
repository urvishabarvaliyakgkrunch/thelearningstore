// src/components/layout/navPending.ts
// "A link was clicked and the next page is not there yet": the skeleton of that page type shows at once, until the address changes.
// The kind of the LAST clicked page is also kept (lastKind): the root loading.tsx shows that skeleton instead of the home one.
// Why: links prefetch only on hover (fewer WP calls), so Next often does not know the next page's own loading.tsx yet and falls back
// to the root one; that was always the home skeleton (narrow title, wrong layout) for a moment, then the right one.
import type { MouseEvent } from "react";
import { useSyncExternalStore } from "react";

export type SkelKind =
  | "home" | "shop" | "shop-nosidebar" | "product"
  | "cart" | "checkout" | "order" | "account" | "wishlist" | "compare"
  | "text" | "contact" | "brands" | "blog-list" | "blog-post";
let kind: SkelKind | null = null;
let lastKind: SkelKind | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

// A filter / sort click on the SAME page (shop, category ...): the page stays, only the query changes; the grid shows a veil until the new one is there
let filtering = false;
let filterTimer: ReturnType<typeof setTimeout> | undefined;
const setFiltering = (on: boolean) => { if (filtering !== on) { filtering = on; emit(); } };
export const startFilter = () => { setFiltering(true); clearTimeout(filterTimer); filterTimer = setTimeout(() => setFiltering(false), 30_000); };
export const endFilter = () => { clearTimeout(filterTimer); setFiltering(false); };
export const useFiltering = () => useSyncExternalStore(sub, () => filtering, () => false);

export const startNav = (k: SkelKind) => { kind = k; lastKind = k; emit(); };
export const endNav = () => { if (kind) { kind = null; emit(); } };
// remember the page type without hiding the old page (plain links, back / forward)
export const noteNav = (k: SkelKind | null) => { if (k && k !== lastKind) { lastKind = k; emit(); } };
export const usePendingKind = () => useSyncExternalStore(sub, () => kind, () => null);
export const useLastKind = () => useSyncExternalStore(sub, () => lastKind, () => null);

const TEXT_PAGES = /^\/(about-us|delivery|privacy|terms-conditions|school-secretary)\/?$/;
const BLOG_LISTS = /^\/(craft-ideas-latest-product-news-from-the-learning-store|category|tag)(\/|$)/;

// which skeleton fits the page a link goes to (same choice as that route's loading.tsx). null = not a page of this site.
export function skeletonFor(href: string): SkelKind | null {
  const p = href.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0];
  if (p === "/" || p === "") return "home";
  if (/^\/(api|media|_next|wp-content)\//.test(p)) return null;
  if (/^\/(product-category|product-tag|shop|new-products|search)(\/|$)/.test(p)) return "shop";
  if (/^\/(color|brand)\/./.test(p)) return "shop-nosidebar";
  if (/^\/product\/./.test(p)) return "product";
  if (/^\/cart\/?$/.test(p)) return "cart";
  if (/^\/checkout\/order-received\//.test(p)) return "order";
  if (/^\/checkout\/?$/.test(p)) return "checkout";
  if (/^\/my-account(\/|$)/.test(p)) return "account";
  if (/^\/wishlist\/?$/.test(p)) return "wishlist";
  if (/^\/compare-products\/?$/.test(p)) return "compare";
  if (/^\/brands\/?$/.test(p)) return "brands";
  if (/^\/contact-us\/?$/.test(p)) return "contact";
  if (TEXT_PAGES.test(p)) return "text";
  if (BLOG_LISTS.test(p)) return "blog-list";
  if (/^\/[^/]+\/?$/.test(p)) return "blog-post"; // app/[slug] = blog post
  return null;
}

// Called from the onClick of every internal link (SkelLink / NavLink): plain left click to another page
export function skeletonOnClick(e: MouseEvent, href: unknown, target?: string) {
  const h = typeof href === "string" ? href : (href as { pathname?: string } | null)?.pathname ?? "";
  const k = skeletonFor(h);
  if (!k || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (target && target !== "_self")) return;
  if (/^https?:\/\//.test(h) && !h.startsWith(window.location.origin)) return;
  if (h.split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/, "") === window.location.pathname) {
    // same page, other filter: no skeleton, but the grid shows a veil (ShopResults)
    if (h.includes("?") && /^\/(shop|product-category|new-products|brand|product-tag|color|tag|search)/.test(window.location.pathname)) startFilter();
    return;
  }
  startNav(k);
  window.scrollTo(0, 0);
}
