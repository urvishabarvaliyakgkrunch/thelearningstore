// src/components/shop/ShopPage.tsx
// Reads the URL (per request), then serves the cached view for exactly that URL (ShopView.tsx).
import { notFound } from "next/navigation";
import { normalizeShopQuery } from "@/lib/shopQuery";
import { getShopView, type ShopMode } from "./ShopView";

export type { ShopMode } from "./ShopView";
export { SHOP_QUERY_KEYS } from "@/lib/shopQuery";
type Query = { [key: string]: string | string[] | undefined };
type Props = { segments: string[] | null; page: number; searchParams: Promise<Query>; mode?: ShopMode };

export default async function ShopPage({ segments, page, searchParams, mode = {} }: Props) {
  // one spelling per filter view = one cache entry (?brand=b,a = a,b; per_page=50 = the default), so a repeat filter needs no WP call
  const sp = normalizeShopQuery(await searchParams, !!mode.newest);
  const view = await getShopView({ segments, page, sp, mode });
  // a WP read that failed (slow / down) is NOT a 404: throwing keeps the page out of the ISR cache, so the next visit retries.
  // At `next build` a failed read gives the short-lived 404 instead (one WP hiccup must not fail the deploy; rebuilt on the first visit)
  if (view.missing && view.failed && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("Shop data temporarily unavailable");
  if (view.missing) notFound();
  return view.node;
}
