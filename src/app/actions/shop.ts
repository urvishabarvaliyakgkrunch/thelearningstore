// src/app/actions/shop.ts
"use server";
// Infinite scroll on shop / category / brand / search pages: the cards of one more page, rendered on the server
// (so cart, wishlist, compare and quick view buttons stay React components)
import type { ReactNode } from "react";
import { SHOP_QUERY_KEYS } from "@/components/shop/ShopPage";
import { getShopView, type ShopInput, type ShopMode } from "@/components/shop/ShopView";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

// Client input is not trusted: rebuild it with only the known fields (also keeps the cache keys clean)
export async function loadMoreProducts(raw: ShopInput): Promise<ReactNode | null> {
  const page = Math.floor(Number(raw?.page));
  if (!(page >= 2 && page <= 1000)) return null;
  const segments = Array.isArray(raw.segments) ? raw.segments.slice(0, 8).map((s) => str(s, 200)) : null;
  const sp: Record<string, string> = {};
  for (const k of SHOP_QUERY_KEYS) {
    const v = str(raw.sp?.[k], 500);
    if (v) sp[k] = v;
  }
  const mode: ShopMode = {};
  if (typeof raw.mode?.search === "string") mode.search = raw.mode.search.slice(0, 200);
  if (typeof raw.mode?.brandSlug === "string") mode.brandSlug = raw.mode.brandSlug.slice(0, 100);
  if (typeof raw.mode?.tagSlug === "string") mode.tagSlug = raw.mode.tagSlug.slice(0, 100);
  if (raw.mode?.newest === true) mode.newest = true;
  const view = await getShopView({ segments, page, sp, mode, items: true });
  return view.missing ? null : view.node;
}
