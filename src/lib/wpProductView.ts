// src/lib/wpProductView.ts
// FIRST SCREEN of the single product page = ONE plugin call (tls-shop/v1/product-view = product, reviews, variations, brand
// logo). Related / People Also Bought = the SECOND call (tls-shop/v1/product-related), streamed after the first screen.
// Route missing / failed: the separate reads (old way).
// Never throws: `failed` tells the page to show "Try again" instead of a 404.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG, REVIEWS_TAG, productTag } from "@/lib/cacheTags";
import { getProductResult, getProducts, getProductsByIds, mapAttributes, mapProduct, mapVariations } from "@/lib/wc";
import { wpFetch } from "@/lib/wpFetch";
import { getBrands } from "@/lib/wpBrands";
import { WpBusyError, orFallback } from "@/lib/keepLastGood";
import { getProductExtras } from "@/lib/wpRelated";
import { EMPTY_REVIEWS, toReviews, type RawReviews, type Reviews } from "@/lib/wpReviews";
import type { Product, VariationRow } from "@/types/shop";

export type ProductBundle = {
  product: Product | null;
  failed?: true;
  reviews: Reviews;
  variations: VariationRow[] | null; // null = not read here (the page reads them itself)
  brandLogo: string | null; // null = not read here
};

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- plugin JSON, narrowed below
const POOL = 20;

// Same rule as the WP theme: ids (related, then upsell), filled up from the same category
function buildPool(selfId: number, ids: number[], byIds: Product[], sameCat: Product[]): Product[] {
  let order = [...ids];
  let pool = byIds;
  if (pool.length < POOL) {
    const have = new Set([selfId, ...pool.map((p) => p.id)]);
    order = [...order, ...sameCat.filter((p) => !have.has(p.id)).slice(0, POOL - pool.length).map((p) => p.id)];
    pool = [...pool, ...sameCat.filter((p) => order.includes(p.id) && !pool.some((q) => q.id === p.id))];
  }
  return order.map((id) => pool.find((p) => p.id === id)).filter((p): p is Product => !!p);
}

// "missing" = plugin route not there (404): old reads. WP / host busy (429, 5xx, timeout): THROWS, so nothing is cached and the
// last good copy stays (lib/keepLastGood.ts); readBundle turns it into "failed" (NO old reads: more calls into the limit)
async function readView(slug: string): Promise<ProductBundle | "missing"> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, productTag(slug), REVIEWS_TAG);
  let d: Raw;
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/product-view?slug=${encodeURIComponent(slug)}&v=2`, { deadlineMs: 20_000, timeoutMs: 15_000 });
    if (res.status === 404) {
      cacheLife("failed");
      return "missing";
    }
    if (!res.ok) throw new Error(`status ${res.status}`);
    d = (await res.json()) as Raw;
  } catch (err) {
    throw new WpBusyError(`product-view ${slug} (${(err as Error)?.message ?? err})`);
  }
  cacheLife("days"); // WP cache-sync clears product-<slug> on product + stock save
  if (!d.product) return { product: null, reviews: EMPTY_REVIEWS, variations: null, brandLogo: null };
  const product = { ...mapProduct(d.product), attributes: mapAttributes(d.product.attributes) };
  return {
    product,
    reviews: toReviews(d.reviews as RawReviews),
    variations: d.variations ? mapVariations(d.variations.parent, d.variations.rows) : null,
    brandLogo: d.brandLogo ?? "",
  };
}

// Old way (plugin route missing): product + reviews
async function legacy(slug: string): Promise<ProductBundle> {
  const { product, failed } = await getProductResult(slug);
  if (failed) return { product: null, failed: true, reviews: EMPTY_REVIEWS, variations: null, brandLogo: null };
  if (!product) return { product: null, reviews: EMPTY_REVIEWS, variations: null, brandLogo: null };
  const extras = await getProductExtras(slug);
  return { product, reviews: extras.reviews, variations: null, brandLogo: null };
}

async function readBundle(slug: string): Promise<ProductBundle> {
  const v = await orFallback<ProductBundle | "missing" | "failed">(readView(slug), "failed", `product-view ${slug}`);
  if (v === "failed") return { product: null, failed: true, reviews: EMPTY_REVIEWS, variations: null, brandLogo: null };
  return v === "missing" ? legacy(slug) : v;
}

export const getProductBundle = cache(readBundle); // one lookup per request (metadata + page)

// SECOND call: related + people-also-bought candidates, in order (Related = first 5, Also bought = next 5).
// Never throws; a failed read = no section (1 min retry).
async function legacyPool(slug: string, productId: number, catId: number | undefined): Promise<Product[]> {
  const extras = await getProductExtras(slug);
  const ids = [...new Set([...extras.related, ...extras.upsell])].filter((id) => id !== productId).slice(0, POOL);
  const sameCatRead = () => (catId ? getProducts({ category: catId, perPage: 30 }) : Promise.resolve({ items: [] as Product[] }));
  const [byIds, early] = await Promise.all([
    ids.length ? getProductsByIds(ids, productTag(slug)) : Promise.resolve([] as Product[]),
    ids.length < POOL ? sameCatRead() : Promise.resolve(null),
  ]);
  const sameCat = byIds.length < POOL ? (early ?? (await sameCatRead())).items : [];
  return buildPool(productId, ids, byIds, sameCat);
}

// Old way (plugin route missing). An empty answer because WP failed is kept 1 minute only, never "days".
async function legacyRelated(slug: string): Promise<Product[]> {
  const { product, failed } = await getProductResult(slug);
  const pool = product ? await legacyPool(slug, product.id, product.categories[product.categories.length - 1]?.id) : [];
  if (failed || !pool.length) cacheLife("failed");
  else cacheLife("days");
  return pool;
}

async function readRelated(slug: string): Promise<Product[]> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, productTag(slug));
  let d: Raw;
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/product-related?slug=${encodeURIComponent(slug)}&desc=0`, { deadlineMs: 20_000, timeoutMs: 15_000 });
    if (res.status === 404) return await legacyRelated(slug); // plugin route missing: the old reads
    if (!res.ok) throw new Error(`status ${res.status}`);
    d = (await res.json()) as Raw;
  } catch (err) {
    // WP / host busy (429, 5xx): throw = nothing cached, the last good section stays; no old reads (more calls into the limit)
    throw new WpBusyError(`product-related ${slug} (${(err as Error)?.message ?? err})`);
  }
  const ids = ((d.ids ?? []) as number[]).filter((id) => id !== 0);
  const pool = buildPool(0, ids, ((d.byIds ?? []) as Raw[]).map(mapProduct), ((d.sameCat ?? []) as Raw[]).map(mapProduct));
  cacheLife("days"); // WP cache-sync clears product-<slug> on product + stock save
  return pool;
}

// Never throws: WP busy and no good copy yet = no section (the page is kept 1 minute only)
export function getRelatedPool(slug: string): Promise<Product[]> {
  return orFallback(readRelated(slug), [], `product-related ${slug}`);
}

// Brand logo when the bundle did not bring it (old way): same rule as before, slug at the end of the brand link
export async function brandLogoOf(brandPath: string): Promise<string> {
  const path = brandPath.replace(/\/$/, "");
  return (await getBrands()).find((b) => path.endsWith(`/${b.slug}`))?.image ?? "";
}
