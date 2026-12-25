// src/components/shop/ShopPage.tsx
// Reads the URL (per request), then serves the cached view for exactly that URL (ShopView.tsx).
import { notFound } from "next/navigation";
import { getShopView, type ShopMode } from "./ShopView";

export type { ShopMode } from "./ShopView";
type Query = { [key: string]: string | string[] | undefined };
type Props = { segments: string[] | null; page: number; searchParams: Promise<Query>; mode?: ShopMode };

// Only these params change the view: anything else (utm_, fbclid ...) must not make a new cache entry
export const SHOP_QUERY_KEYS = ["s", "orderby", "per_page", "min_price", "max_price", "stock", "brand", "subcat", "product_cat"];

export default async function ShopPage({ segments, page, searchParams, mode = {} }: Props) {
  const q = await searchParams;
  const sp: Record<string, string> = {};
  for (const k of SHOP_QUERY_KEYS) {
    const v = q[k];
    const value = Array.isArray(v) ? v.join(",") : v;
    if (value) sp[k] = value;
  }
  const view = await getShopView({ segments, page, sp, mode });
  if (view.missing) notFound();
  return view.node;
}
