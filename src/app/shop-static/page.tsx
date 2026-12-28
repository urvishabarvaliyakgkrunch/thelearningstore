// src/app/shop-static/page.tsx
// STATIC COPY of /shop/ for URLs without a filter (next.config.ts rewrites /shop/ here; the address does not change).
// No searchParams, so it is prerendered and served from the CDN. /shop-static/ opened directly redirects to /shop/.
import type { Metadata } from "next";
import { shopMetadata } from "@/components/shop/categoryMeta";
import ShopRoute from "@/components/shop/ShopRoute";

// title from the page's own shop-view call (no separate GraphQL read)
export const generateMetadata = (): Promise<Metadata> => shopMetadata("shop", 1);

export default function Page() {
  return <ShopRoute segments={null} page={1} searchParams={Promise.resolve({})} bodyClass="woocommerce-shop" />;
}
