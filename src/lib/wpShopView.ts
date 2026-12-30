// src/lib/wpShopView.ts
// The whole data of a shop / category / new-products / search page in ONE WP call (plugin route tls-shop/v1/shop-view):
// brand page too (brand_slug), tag page (tag) and colour page (attr + attr_term). categories, category order, brand terms + logos, WP page title, matching ids (search), grid products and price range.
// null = plugin route missing / failed: the caller then uses the old separate reads (getCategories, getProducts ...).
import { cacheLife, cacheTag } from "next/cache";
import { BRANDS_TAG, CATEGORIES_TAG, PRODUCTS_TAG, SEARCH_TAG, WP_PAGES_TAG, brandTag, categoryTag, wpPageTag } from "@/lib/cacheTags";
import { mapCategory, mapProduct, type BrandTerm } from "@/lib/wc";
import { mapCollection, type CollectionData } from "@/lib/wcCollection";
import type { Brand } from "@/lib/wpBrands";
import type { ProductTag } from "@/lib/wpTags";
import { ATTR_ROUTES, type AttrTerm } from "@/lib/wpAttrTerms";
import { decode } from "@/lib/html";
import { wpFetch } from "@/lib/wpFetch";
import { WpBusyError, orFallback } from "@/lib/keepLastGood";
import type { Category, ProductPage } from "@/types/shop";

export type ShopDataInput = {
  path: string; s: string; brandSlug: string; productCat: string; titleSlug: string; brand: string; subcat: string;
  page: number; perPage: number; orderby: string; minPrice: number; maxPrice: number; inStock: boolean;
  // tag / colour page only (left out otherwise, so the other pages keep their cache keys)
  tagSlug?: string; attrTaxonomy?: string; attrSlug?: string;
  aws?: true; // search from the header box (AWS results, WP ?type_aws=true); left out otherwise
};
export type ShopData = {
  cats: Category[]; order: Record<string, number>; brandTerms: BrandTerm[]; brands: Brand[]; title: string;
  ids: number[] | null; result: ProductPage; collection: CollectionData;
  tag: ProductTag | null; attrTerm: AttrTerm | null; // null = not asked, or no such tag / colour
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

// "missing" = the plugin route does not exist (404): the caller may use the old separate reads.
// "failed" = WP / its host did not answer (429, 5xx, timeout): NO old reads (10 more calls into a rate limit made pages take 50 s).
export type WpMiss = "missing" | "failed";

// WP / host busy (429, 5xx, timeout) THROWS (lib/keepLastGood.ts): nothing is cached, the last good copy stays.
async function getShopGlobal(): Promise<Global | "missing"> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  let g: Global;
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/shop-view?part=global`, { deadlineMs: 20_000, timeoutMs: 15_000 });
    if (res.status === 404) {
      cacheLife("failed");
      return "missing";
    }
    if (!res.ok) throw new Error(`status ${res.status}`);
    g = mapGlobal((await res.json()) as Raw);
    if (!g.cats.length) throw new Error("no categories");
  } catch (err) {
    throw new WpBusyError(`shop-view global (${(err as Error)?.message ?? err})`);
  }
  cacheLife("days");
  return g;
}

// The site-wide part on its own (categories, order, brand terms, brand logos): tag / colour pages and the sorts the plugin route
// does not do use it too, instead of 4 separate reads (getCategories = 6 paged calls, order, brands, brand terms).
// THROWS when WP is busy: only for other "use cache" functions (ShopView), which must not cache the failure either.
export function getShopGlobalOrThrow(): Promise<Global | "missing"> {
  return getShopGlobal();
}

// All product categories from the site-wide part (ONE cached WP call, shared with every shop / category page).
// null = plugin route missing / failed: the caller uses getCategories() (Store API, 6 paged calls).
export async function getShopCategories(): Promise<Category[] | null> {
  const g = await orFallback<Global | WpMiss>(getShopGlobal(), "failed", "shop-view global");
  return typeof g === "string" ? null : g.cats;
}

// THROWS when WP is busy: only for other "use cache" functions (ShopView). Plain callers (metadata) use getShopData.
export async function getShopDataOrThrow(q: ShopDataInput): Promise<ShopData | "missing"> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  if (q.s) cacheTag(SEARCH_TAG);
  if (q.titleSlug) cacheTag(WP_PAGES_TAG, wpPageTag(q.titleSlug));
  // desc=0: products without the long description (the quick view loads it), lighter for WP and a smaller page
  const params = new URLSearchParams({ page: String(q.page), per_page: String(q.perPage), lite: "1", desc: "0" });
  for (const [k, v] of [["path", q.path], ["s", q.s], ["product_cat", q.productCat], ["title_slug", q.titleSlug], ["brand_slug", q.brandSlug], ["brand", q.brand], ["subcat", q.subcat], ["orderby", q.orderby], ["tag", q.tagSlug ?? ""], ["attr", q.attrTaxonomy ?? ""], ["attr_term", q.attrSlug ?? ""]] as const) {
    if (v) params.set(k, v);
  }
  if (q.minPrice) params.set("min_price", String(q.minPrice));
  if (q.maxPrice) params.set("max_price", String(q.maxPrice));
  if (q.inStock) params.set("stock", "1");
  if (q.aws) params.set("aws", "1");
  // the page's own call and the site-wide part run together (the site-wide part is a cache hit after the first page).
  // A busy site-wide part throws on its own (WpBusyError): it goes straight through, nothing is cached here either.
  const [answer, g] = await Promise.all([
    wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/shop-view?${params}`, { deadlineMs: 20_000, timeoutMs: 15_000 })
      .then(async (res) => (res.status === 404 ? null : res.ok ? ((await res.json()) as Raw) : Promise.reject(new Error(`status ${res.status}`))))
      .catch((err) => Promise.reject(new WpBusyError(`shop-view ${params} (${(err as Error)?.message ?? err})`))),
    getShopGlobal(),
  ]);
  if (answer === null || g === "missing") {
    cacheLife("failed");
    return "missing";
  }
  // a tag / colour page on a plugin without that support ("terms" not 1: it answered the whole shop): the old reads. "hours", not
  // "failed": the 1-minute life would make every tag / colour page short-lived until the plugin is updated (= more WP calls)
  if ((q.tagSlug || q.attrSlug) && answer.terms !== 1) {
    cacheLife("hours");
    return "missing";
  }
  const d = answer;
  if (d.catId) cacheTag(categoryTag(d.catId));
  if (d.brandId) cacheTag(brandTag(d.brandId));
  const total = Number(d.total ?? 0);
  const t = d.tag as Raw | null;
  const a = d.attrTerm as Raw | null;
  const route = a ? ATTR_ROUTES[String(a.taxonomy)] : undefined;
  cacheLife("days");
  return {
    ...g,
    title: decode(d.title ?? ""),
    ids: d.ids ?? null,
    result: { items: ((d.products ?? []) as Raw[]).map(mapProduct), total, totalPages: Math.max(1, Math.ceil(total / q.perPage)) },
    collection: d.collection ? mapCollection(d.collection) : { range: null, categoryIds: [] },
    tag: t ? { id: Number(t.id), slug: String(t.slug), name: decode(String(t.name)), href: String(t.href) } : null,
    attrTerm: a && route ? { id: Number(a.id), slug: String(a.slug), name: decode(String(a.name)), taxonomy: String(a.taxonomy), attrName: decode(String(a.attrName)), href: `/${route}/${a.slug}/` } : null,
  };
}

// shop-view input of a tag / colour page (nothing for the other pages: their cache keys stay the same). ShopView, tagMeta and
// colorMeta all build it with this, so the page title comes from the page's own cache entry (no separate GraphQL / term reads).
export const termInput = (mode: { tagSlug?: string; attr?: { taxonomy: string; slug: string } }) => ({
  ...(mode.tagSlug ? { tagSlug: mode.tagSlug } : {}),
  ...(mode.attr ? { attrTaxonomy: mode.attr.taxonomy, attrSlug: mode.attr.slug } : {}),
});

// Plain list view of a tag / colour page (no filter, first sort): the same input as ShopView without search params
export const plainTermInput = (mode: { tagSlug?: string; attr?: { taxonomy: string; slug: string } }, page: number): ShopDataInput => ({
  path: "", s: "", brandSlug: "", productCat: "", titleSlug: "", brand: "", subcat: "", page, perPage: 50, orderby: "", minPrice: 0, maxPrice: 0, inStock: false, ...termInput(mode),
});

// Never throws: "failed" = WP busy and no good copy yet (metadata then uses its defaults)
export function getShopData(q: ShopDataInput): Promise<ShopData | WpMiss> {
  return orFallback<ShopData | WpMiss>(getShopDataOrThrow(q), "failed", "shop-view");
}
