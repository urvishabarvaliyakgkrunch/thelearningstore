// src/lib/wpHome.ts
// Home page product sliders from the WooCommerce Store API (2 calls, same rules as the theme: 8 best sellers, 8 newest).
import { cacheLife, cacheTag } from "next/cache";
import { HOME_PRODUCTS_TAG, PRODUCTS_TAG, productTag } from "@/lib/cacheTags";
import { euro } from "@/lib/html";
import { getProducts, mapProduct } from "@/lib/wc";
import { wpFetch } from "@/lib/wpFetch";
import type { Product, ProductPage } from "@/types/shop";
import type { HomeData, ProductCardData } from "@/types/home";

const card = (p: Product, isNew: boolean): ProductCardData => ({
  id: p.id,
  name: p.name,
  href: p.path,
  image: p.image?.thumbnail ?? "",
  price: euro(p.price),
  sku: p.sku,
  inStock: p.inStock,
  isNew,
  description: p.description || p.shortDescription,
  fullImage: p.image?.src,
  priceMinor: p.price,
  exTaxMinor: p.exTax,
  variable: p.variable,
});

async function readOne(): Promise<[ProductPage, ProductPage] | null> {
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/home-products?desc=0`, { deadlineMs: 20_000, timeoutMs: 15_000 });
    if (!res.ok) return null;
    const d = (await res.json()) as { top: Record<string, unknown>[]; fresh: Record<string, unknown>[] };
    const page = (rows: Record<string, unknown>[]): ProductPage => ({ items: rows.map(mapProduct), total: rows.length, totalPages: 1 });
    return [page(d.top), page(d.fresh)];
  } catch {
    return null;
  }
}

export async function getHomeProducts(): Promise<Pick<HomeData, "topSellers" | "newProducts">> {
  "use cache: remote";
  cacheTag(HOME_PRODUCTS_TAG, PRODUCTS_TAG);
  // ONE plugin call (best sellers + newest); without the plugin route: the 2 Store API calls
  const one = await readOne();
  const [top, fresh] = one ?? (await Promise.all([getProducts({ perPage: 8, orderby: "popularity" }), getProducts({ perPage: 8, orderby: "date" })]));
  // getProducts returns an empty list when WP failed: show no cards (no old copy) and retry soon
  if (!top.items.length || !fresh.items.length) {
    cacheLife("failed");
    return { topSellers: [], newProducts: [] };
  }
  // each shown product's own tag: WP cache-sync clears product-<slug> on a product / stock save, so the home cards follow at once.
  // A NEW product clears home-products (cache-sync transition_post_status). Best-seller order may lag up to a day: fine for a slider.
  cacheTag(...[...top.items, ...fresh.items].map((p) => productTag(p.slug)));
  cacheLife("days");
  return { topSellers: top.items.map((p) => card(p, false)), newProducts: fresh.items.map((p) => card(p, true)) };
}
