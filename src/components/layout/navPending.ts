// src/components/layout/navPending.ts
// "A link was clicked and the next page is not there yet": the skeleton of that page type shows at once, until the address changes.
import type { MouseEvent } from "react";
import { useSyncExternalStore } from "react";

export type SkelKind = "home" | "shop" | "shop-nosidebar" | "product";
let kind: SkelKind | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const startNav = (k: SkelKind) => { kind = k; emit(); };
export const endNav = () => { if (kind) { kind = null; emit(); } };
export const usePendingKind = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => kind, () => null);

// which skeleton fits the page a link goes to (null = other pages: Next's own loading.tsx handles those)
export function skeletonFor(href: string): SkelKind | null {
  const p = href.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0];
  if (p === "/" || p === "") return "home";
  if (/^\/(product-category|product-tag|shop|new-products|search)(\/|$)/.test(p)) return "shop";
  if (/^\/(color|brand)\/./.test(p)) return "shop-nosidebar";
  if (/^\/product\/./.test(p)) return "product";
  return null;
}

// Called from the onClick of every internal link (SkelLink / NavLink): plain left click to another page of those types
export function skeletonOnClick(e: MouseEvent, href: unknown, target?: string) {
  const h = typeof href === "string" ? href : (href as { pathname?: string } | null)?.pathname ?? "";
  const k = skeletonFor(h);
  if (!k || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (target && target !== "_self")) return;
  if (/^https?:\/\//.test(h) && !h.startsWith(window.location.origin)) return;
  if (h.split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/, "") === window.location.pathname) return; // same page (filters): nothing to wait for
  startNav(k);
  window.scrollTo(0, 0);
}
