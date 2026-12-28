// src/lib/wpShopView.ts
// The whole data of a shop / category / new-products / search page in ONE WP call (plugin route tls-shop/v1/shop-view):
// brand page too (brand_slug). categories, category order, brand terms + logos, WP page title, matching ids (search), grid products and price range.
// null = plugin route missing / failed: the caller then uses the old separate reads (getCategories, getProducts ...).
import { cacheLife, cacheTag } from "next/cache";
import { BRANDS_TAG, CATEGORIES_TAG, PRODUCTS_TAG, SEARCH_TAG, WP_PAGES_TAG, brandTag, categoryTag, wpPageTag } from "@/lib/cacheTags";
import { mapCategory, mapProduct, type BrandTerm } from "@/lib/wc";
import { mapCollection, type CollectionData } from "@/lib/wcCollection";
import type { Brand } from "@/lib/wpBrands";
import { decode } from "@/lib/html";
import { wpFetch } from "@/lib/wpFetch";
import type { Category, ProductPage } from "@/types/shop";

export type ShopDataInput = {
  path: string; s: string; brandSlug: string; productCat: string; titleSlug: string; brand: string; subcat: string;
  page: number; perPage: number; orderby: string; minPrice: number; maxPrice: number; inStock: boolean;
};
export type ShopData = {
  cats: Category[]; order: Record<string, number>; brandTerms: BrandTerm[]; brands: Brand[]; title: string;
  ids: number[] | null; result: ProductPage; collection: CollectionData;
};

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- plugin JSON, narrowed below

// The part that is the same on EVERY shop page (582 categories, order, brand terms, brand logos): ONE remote cache entry for
// the whole site, so a cold category page only needs its own light call (grid + price range).
type Global = Pick<ShopData, "cats" | "order" | "brandTerms" | "brands">;
function mapGlobal(d: Raw): Global {
  return {
    cats: ((d.cats ?? []) as Raw[]).map(mapCategory),
    order: d.order ?? {},
    brandTerms: ((d.brandTerms ?? []) as Raw[]).map((t) => ({ id: t.id, slug: t.slug, name: decode(t.name), count: t.count })),
    brands: ((d.brands ?? []) as Raw[]).map((b) => ({ id: b.id, slug: b.slug, name: decode(b.name), href: b.href, image: b.image ?? "" })),
  };
}

async function getShopGlobal(): Promise<Global | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/shop-view?part=global`, { deadlineMs: 20_000, timeoutMs: 15_000 });
    if (!res.ok) throw new Error(`shop-view global ${res.status}`);
    const g = mapGlobal((await res.json()) as Raw);
    if (!g.cats.length) throw new Error("no categories");
    cacheLife("days");
    return g;
  } catch {
    cacheLife("failed");
    return null;
  }
}

// The site-wide part on its own (categories, order, brand terms, brand logos): tag / colour pages and the sorts the plugin route
// does not do use it too, instead of 4 separate reads (getCategories = 6 paged calls, order, brands, brand terms).
export async function getShopGlobalData(): Promise<Global | null> {
  return getShopGlobal();
}

// All product categories from the site-wide part (ONE cached WP call, shared with every shop / category page).
// null = plugin route missing / failed: the caller uses getCategories() (Store API, 6 paged calls).
export async function getShopCategories(): Promise<Category[] | null> {
  return (await getShopGlobal())?.cats ?? null;
}

export async function getShopData(q: ShopDataInput): Promise<ShopData | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  if (q.s) cacheTag(SEARCH_TAG);
  if (q.titleSlug) cacheTag(WP_PAGES_TAG, wpPageTag(q.titleSlug));
  // desc=0: products without the long description (the quick view loads it), lighter for WP and a smaller page
  const params = new URLSearchParams({ page: String(q.page), per_page: String(q.perPage), lite: "1", desc: "0" });
  for (const [k, v] of [["path", q.path], ["s", q.s], ["product_cat", q.productCat], ["title_slug", q.titleSlug], ["brand_slug", q.brandSlug], ["brand", q.brand], ["subcat", q.subcat], ["orderby", q.orderby]] as const) {
    if (v) params.set(k, v);
  }
  if (q.minPrice) params.set("min_price", String(q.minPrice));
  if (q.maxPrice) params.set("max_price", String(q.maxPrice));
  if (q.inStock) params.set("stock", "1");
  try {
    // the page's own call and the site-wide part run together (the site-wide part is a cache hit after the first page)
    const [res, g] = await Promise.all([wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/shop-view?${params}`, { deadlineMs: 20_000, timeoutMs: 15_000 }), getShopGlobal()]);
    if (!res.ok) throw new Error(`shop-view ${res.status}`);
    if (!g) throw new Error("no global part");
    const d = (await res.json()) as Raw;
    if (d.catId) cacheTag(categoryTag(d.catId));
    if (d.brandId) cacheTag(brandTag(d.brandId));
    const total = Number(d.total ?? 0);
    cacheLife("days");
    return {
      ...g,
      title: decode(d.title ?? ""),
      ids: d.ids ?? null,
      result: { items: (d.products as Raw[]).map(mapProduct), total, totalPages: Math.max(1, Math.ceil(total / q.perPage)) },
      collection: d.collection ? mapCollection(d.collection) : { range: null, categoryIds: [] },
    };
  } catch {
    cacheLife("failed");
    return null;
  }
}
