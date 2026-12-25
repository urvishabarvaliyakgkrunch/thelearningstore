// src/app/new-products-static/page.tsx
// STATIC COPY of /new-products/ for URLs without a filter (next.config.ts rewrites it here; the address does not change).
// No searchParams, so it is served from the CDN. Opened directly it redirects to /new-products/.
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import ShopRoute from "@/components/shop/ShopRoute";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("new-products");

export default function Page() {
  return <ShopRoute segments={null} page={1} searchParams={Promise.resolve({})} bodyClass="woocommerce-shop" mode={{ newest: true }} />;
}
