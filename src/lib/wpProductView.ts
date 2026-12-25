// src/lib/wpProductView.ts
// Everything the single product page needs. Cold: ONE plugin call (tls-shop/v1/product-view = product, related / upsell
// products, same-category fill, reviews, variations, brand logo). Route missing / failed: the separate reads (old way).
// Never throws: `failed` tells the page to show "Try again" instead of a 404.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG, REVIEWS_TAG, productTag } from "@/lib/cacheTags";
import { getProductResult, getProducts, getProductsByIds, mapAttributes, mapProduct, mapVariations } from "@/lib/wc";
import { wpFetch } from "@/lib/wpFetch";
import { getBrands } from "@/lib/wpBrands";
import { getProductExtras } from "@/lib/wpRelated";
import { EMPTY_REVIEWS, toReviews, type RawReviews, type Reviews } from "@/lib/wpReviews";
import type { Product, VariationRow } from "@/types/shop";

export type ProductBundle = {
  product: Product | null;
  failed?: true;
  reviews: Reviews;
  pool: Product[]; // related + "people also bought" candidates, in order (Related = first 5, Also bought = next 5)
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

async function readView(slug: string): Promise<ProductBundle | "failed"> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, productTag(slug), REVIEWS_TAG);
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/product-view?slug=${encodeURIComponent(slug)}`, { deadlineMs: 40_000, timeoutMs: 30_000 });
    if (!res.ok) throw new Error(`product-view ${res.status}`);
    const d = (await res.json()) as Raw;
    cacheLife("hours");
    if (!d.product) return { product: null, reviews: EMPTY_REVIEWS, pool: [], variations: null, brandLogo: null };
    const product = { ...mapProduct(d.product), attributes: mapAttributes(d.product.attributes) };
    const ids = ((d.ids ?? []) as number[]).filter((id) => id !== product.id);
    return {
      product,
      reviews: toReviews(d.reviews as RawReviews),
      pool: buildPool(product.id, ids, ((d.byIds ?? []) as Raw[]).map(mapProduct), ((d.sameCat ?? []) as Raw[]).map(mapProduct)),
      variations: d.variations ? mapVariations(d.variations.parent, d.variations.rows) : null,
      brandLogo: d.brandLogo ?? "",
    };
  } catch {
    cacheLife("failed");
    return "failed";
  }
}

// Old way (plugin route missing): product, extras, related and same-category reads
async function legacy(slug: string): Promise<ProductBundle> {
  const { product, failed } = await getProductResult(slug);
  if (failed) return { product: null, failed: true, reviews: EMPTY_REVIEWS, pool: [], variations: null, brandLogo: null };
  if (!product) return { product: null, reviews: EMPTY_REVIEWS, pool: [], variations: null, brandLogo: null };
  const extras = await getProductExtras(slug);
  const ids = [...new Set([...extras.related, ...extras.upsell])].filter((id) => id !== product.id).slice(0, POOL);
  const catId = product.categories[product.categories.length - 1]?.id;
  const sameCatRead = () => (catId ? getProducts({ category: catId, perPage: 30 }) : Promise.resolve({ items: [] as Product[] }));
  const [byIds, early] = await Promise.all([
    ids.length ? getProductsByIds(ids, productTag(slug)) : Promise.resolve([] as Product[]),
    ids.length < POOL ? sameCatRead() : Promise.resolve(null),
  ]);
  const sameCat = byIds.length < POOL ? (early ?? (await sameCatRead())).items : [];
  return { product, reviews: extras.reviews, pool: buildPool(product.id, ids, byIds, sameCat), variations: null, brandLogo: null };
}

async function readBundle(slug: string): Promise<ProductBundle> {
  const v = await readView(slug);
  return v === "failed" ? legacy(slug) : v;
}

export const getProductBundle = cache(readBundle); // one lookup per request (metadata + page)

// Brand logo when the bundle did not bring it (old way): same rule as before, slug at the end of the brand link
export async function brandLogoOf(brandPath: string): Promise<string> {
  const path = brandPath.replace(/\/$/, "");
  return (await getBrands()).find((b) => path.endsWith(`/${b.slug}`))?.image ?? "";
}
