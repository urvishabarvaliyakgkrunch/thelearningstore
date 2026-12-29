// src/lib/wc.ts
// WooCommerce Store API reads (public). Every read is cached; a failed read returns a fallback and is retried soon.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { BRANDS_TAG, CATEGORIES_TAG, PRODUCTS_TAG, SEARCH_TAG, brandTag, categoryTag, productTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { WpBusyError, orFallback } from "@/lib/keepLastGood";
import { wpFetch } from "@/lib/wpFetch";
import type { Category, Product, ProductAttribute, ProductImage, ProductPage, ProductQuery, VariationRow } from "@/types/shop";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1`;

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed in the mappers below

const pathOf = (url: string) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

const mapImage = (i: Raw): ProductImage => ({ src: i.src, thumbnail: i.thumbnail || i.src, alt: i.alt || "" });

export const mapCategory = (c: Raw): Category => ({
  id: c.id, name: decode(c.name), slug: c.slug, parent: c.parent, count: c.count, description: c.description ?? "", image: c.image?.src || null, path: pathOf(c.permalink),
});

// Visible attributes (Color, Brand ...) with their terms. Only the single product page calls this: cards would just get bigger.
export const mapAttributes = (list: Raw[] | undefined): ProductAttribute[] =>
  (list ?? [])
    .map((a) => ({ name: decode(a.name ?? ""), taxonomy: a.taxonomy ?? "", terms: ((a.terms ?? []) as Raw[]).map((t) => ({ name: decode(t.name ?? ""), slug: t.slug ?? "" })).filter((t) => t.name) }))
    .filter((a) => a.name && a.terms.length);

export const mapProduct = (p: Raw): Product => ({
  id: p.id,
  name: decode(p.name),
  slug: p.slug,
  path: pathOf(p.permalink),
  sku: decode(p.sku || ""), // WC sends entities: NTS41&#8211;21 = NTS41–21
  upc: p.extensions?.["tls-meta"]?.upc || undefined,
  model: p.extensions?.["tls-meta"]?.model || undefined,
  price: Number(p.prices?.price ?? 0),
  exTax: Number(p.extensions?.["tls-tax"]?.ex_tax ?? 0) || undefined,
  regularPrice: Number(p.prices?.regular_price ?? 0),
  onSale: !!p.on_sale,
  inStock: !!p.is_in_stock,
  image: p.images?.[0] ? mapImage(p.images[0]) : null,
  images: (p.images ?? []).map(mapImage),
  brand: p.brands?.[0] ? { name: decode(p.brands[0].name), path: pathOf(p.brands[0].link) } : null,
  categories: (p.categories ?? []).map((c: Raw) => ({ id: c.id, name: decode(c.name), path: pathOf(c.link) })),
  tags: (p.tags ?? []).map((t: Raw) => ({ name: decode(t.name), path: pathOf(t.link) })),
  shortDescription: p.short_description ?? "",
  description: p.description ?? "",
  reviewCount: p.review_count ?? 0,
  variable: p.type === "variable",
  maxQty: Number(p.add_to_cart?.maximum) || 9999,
});

async function get(path: string) {
  const res = await wpFetch(`${API}${path}`, { deadlineMs: 40_000, timeoutMs: 20_000 });
  if (!res.ok) throw new Error(`Store API ${res.status}`);
  return res;
}

async function readCategories(): Promise<Category[]> {
  "use cache: remote";
  cacheTag(CATEGORIES_TAG);
  try {
    // staging has 580+ categories: page 1 says how many pages there are, the rest are read in parallel (max 15)
    const url = (page: number) => `/products/categories?per_page=100&hide_empty=false&page=${page}`;
    const first = await get(url(1));
    const pages = Math.min(Number(first.headers.get("x-wp-totalpages") ?? 1), 15);
    const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => get(url(i + 2)).then((r) => r.json() as Promise<Raw[]>)));
    const out: Category[] = [(await first.json()) as Raw[], ...rest].flat().map(mapCategory);
    cacheLife("hours");
    return out;
  } catch {
    cacheLife("failed");
    return [];
  }
}

const ORDER: Record<string, string> = {
  popularity: "orderby=popularity&order=desc",
  date: "orderby=date&order=desc",
  menu_order: "orderby=menu_order&order=asc",
  title: "orderby=title&order=asc",
  "title-desc": "orderby=title&order=asc", // the Store API ignores order=desc for titles: read A-Z and turn it round (see getProducts)
  price: "orderby=price&order=asc",
  "price-desc": "orderby=price&order=desc",
  rating: "orderby=rating&order=desc",
  "rating-asc": "orderby=rating&order=asc",
  model: "orderby=title&order=asc", // the Store API cannot sort by SKU: sorted here (see getProducts)
  "model-desc": "orderby=title&order=asc",
};

// Terms of the WooCommerce attribute pa_brand: the list the WP sidebar "Brands" filter shows (not the product_brand taxonomy)
export type BrandTerm = { id: number; slug: string; name: string; count: number };
async function readBrandTerms(): Promise<BrandTerm[]> {
  "use cache: remote";
  cacheTag(BRANDS_TAG, PRODUCTS_TAG);
  try {
    const attrs: Raw[] = await (await get("/products/attributes")).json();
    const id = attrs.find((a) => a.taxonomy === "pa_brand")?.id;
    if (!id) {
      cacheLife("hours");
      return [];
    }
    const rows: Raw[] = await (await get(`/products/attributes/${id}/terms?per_page=100`)).json();
    cacheLife("hours");
    return rows.filter((t) => t.count > 0).map((t) => ({ id: t.id, slug: t.slug, name: decode(t.name), count: t.count }));
  } catch {
    cacheLife("failed");
    return [];
  }
}

export async function getProducts(q: ProductQuery): Promise<ProductPage> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  if (q.category) cacheTag(categoryTag(q.category));
  if (q.brand) cacheTag(brandTag(q.brand));
  for (const b of q.brands ?? []) cacheTag(brandTag(b));
  for (const c of q.categoryIds ?? []) cacheTag(categoryTag(c));
  if (q.search) cacheTag(SEARCH_TAG);
  const perPage = q.perPage ?? 50;
  const page = q.page ?? 1;
  const params: string[] = [];
  if (q.categoryIds?.length) params.push(`category=${q.categoryIds.join(",")}`);
  else if (q.category) params.push(`category=${q.category}`);
  // sidebar brand filter = WOOF 'pa_brand' attribute terms (q.brands are those term ids), brand pages = product_brand (q.brand)
  if (q.brands?.length) params.push(`attributes[0][attribute]=pa_brand`, ...q.brands.map((b) => `attributes[0][term_id][]=${b}`));
  if (q.brand) params.push(`brand=${q.brand}`);
  if (q.tag) params.push(`tag=${q.tag}`);
  // one attribute term (pa_color ...): index 1, so it can sit next to the sidebar brand choice (index 0)
  if (q.attrTerm) params.push(`attributes[1][attribute]=${q.attrTerm.taxonomy}`, `attributes[1][term_id][]=${q.attrTerm.id}`);
  if (q.include) params.push(`include=${q.include.join(",")}`);
  if (q.search) params.push(`search=${encodeURIComponent(q.search)}`);
  if (q.minPrice) params.push(`min_price=${q.minPrice * 100}`);
  if (q.maxPrice) params.push(`max_price=${q.maxPrice * 100}`);
  if (q.inStock) params.push("stock_status[]=instock");
  const order = ORDER[q.orderby ?? ""] ?? ORDER.menu_order;
  const load = async (pg: number, pp: number) => {
    const res = await get(`/products?per_page=${pp}&page=${pg}&${order}&${params.join("&")}`);
    return { rows: (await res.json()) as Raw[], total: Number(res.headers.get("x-wp-total") ?? 0) };
  };
  try {
    let rows: Raw[];
    let total: number;
    if (q.orderby === "title-desc") {
      // Z-A = the A-Z list read from the end: take the slice [start, end) of the A-Z list (at most 2 requests), then reverse it
      total = (await load(1, perPage)).total;
      const end = total - (page - 1) * perPage;
      const start = Math.max(0, end - perPage);
      const first = Math.floor(start / perPage) + 1;
      const last = Math.floor((Math.max(end, 1) - 1) / perPage) + 1;
      const chunks = end > 0 ? await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => load(first + i, perPage))) : [];
      rows = chunks.flatMap((c) => c.rows).slice(start - (first - 1) * perPage, end - (first - 1) * perPage).reverse();
    } else if (q.orderby === "model" || q.orderby === "model-desc") {
      // SKU order: read up to 500 matching products (5 x 100), sort by SKU here, then cut the page
      const head = await load(1, 100);
      total = head.total;
      const more = await Promise.all(Array.from({ length: Math.min(Math.ceil(total / 100), 5) - 1 }, (_, i) => load(i + 2, 100)));
      const all = [head, ...more].flatMap((c) => c.rows).sort((a, b) => String(a.sku || "").localeCompare(String(b.sku || ""), undefined, { numeric: true, sensitivity: "base" }));
      if (q.orderby === "model-desc") all.reverse();
      rows = all.slice((page - 1) * perPage, page * perPage);
    } else {
      const one = await load(page, perPage);
      rows = one.rows;
      total = one.total || rows.length;
    }
    cacheLife("hours");
    return { items: rows.map(mapProduct), total, totalPages: Math.max(1, Math.ceil(total / perPage)) };
  } catch {
    cacheLife("failed");
    return { items: [], total: 0, totalPages: 0, failed: true };
  }
}

// product null = no such product (404); failed = WP did not answer (must NOT become a 404 page)
async function readProductResult(slug: string): Promise<{ product: Product | null; failed?: true }> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, productTag(slug));
  try {
    const res = await get(`/products?slug=${encodeURIComponent(slug)}`);
    const rows: Raw[] = await res.json();
    cacheLife("hours");
    return { product: rows[0] ? mapProduct(rows[0]) : null };
  } catch {
    cacheLife("failed");
    return { product: null, failed: true };
  }
}

// For the product page: throws when WP failed (outside the cache), so error.tsx shows "Try again" instead of a 404,
// and a page already in the cache keeps being served while it cannot be rebuilt
export async function getProduct(slug: string): Promise<Product | null> {
  const { product, failed } = await getProductResult(slug);
  // at build a throw would fail the whole deploy: there the old rule stays (404, rebuilt after a minute)
  if (failed && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("The shop could not load this product right now.");
  return product;
}

// Several products by id in ONE call (related / upsell lists), keeps the order of ids
export async function getProductsByIds(ids: number[], tag: string): Promise<Product[]> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, tag);
  if (!ids.length) return [];
  try {
    const res = await get(`/products?include=${ids.join(",")}&per_page=${ids.length}`);
    const rows: Raw[] = await res.json();
    cacheLife("hours");
    const byId = new Map(rows.map((r) => [r.id, mapProduct(r)]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  } catch {
    cacheLife("failed");
    return [];
  }
}

// Store API parent product + its variation rows -> table rows of the variation picker (also used by the one-call product view)
export function mapVariations(parent: Raw, rows: Raw[]): VariationRow[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const terms = (name: string): { slug: string; name: string }[] =>
    ((parent.attributes ?? []).find((a: Raw) => a.name === name)?.terms ?? []).map((t: Raw) => ({ slug: t.slug, name: decode(t.name) }));
  return ((parent.variations ?? []) as Raw[]).flatMap((v) => {
    const r = byId.get(v.id);
    if (!r) return [];
    const set: Raw[] = (v.attributes ?? []).filter((a: Raw) => a.value);
    const open = (v.attributes ?? []).filter((a: Raw) => !a.value).map((a: Raw) => ({ attribute: a.name as string, options: terms(a.name) }));
    const label = set.map((a) => terms(a.name).find((t) => t.slug === a.value)?.name ?? a.value).join(" / ");
    return [{
      id: v.id, group: decode(parent.attributes?.[0]?.name ?? "Option"), label: label || decode(r.sku || "Option"), sku: decode(r.sku || ""), price: Number(r.prices?.price ?? 0),
      exTax: Number(r.extensions?.["tls-tax"]?.ex_tax ?? 0) || undefined, inStock: !!r.is_in_stock, maxQty: r.add_to_cart?.maximum ?? 9999,
      open: open.filter((o: { options: unknown[] }) => o.options.length > 1),
      // an open attribute with one term has nothing to choose: sent automatically
      auto: open.filter((o: { options: unknown[] }) => o.options.length === 1).map((o: { attribute: string; options: { slug: string }[] }) => ({ attribute: o.attribute, value: o.options[0].slug })),
    }];
  });
}

// Choices of one variable product: 2 calls (parent for attribute names, then all variations by id). WP busy THROWS (lib/keepLastGood.ts)
async function readVariations(parentId: number): Promise<VariationRow[]> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  try {
    const res = await wpFetch(`${API}/products/${parentId}`, { deadlineMs: 40_000, timeoutMs: 20_000 });
    if (res.status === 404) {
      cacheLife("hours"); // no such product: a real answer, not a failure
      return [];
    }
    if (!res.ok) throw new Error(`Store API ${res.status}`);
    const parent: Raw = await res.json();
    const ids: number[] = (parent.variations ?? []).map((v: Raw) => v.id);
    if (!ids.length) {
      cacheLife("hours");
      return [];
    }
    const rows: Raw[] = await (await get(`/products?include=${ids.join(",")}&type=variation&per_page=100`)).json();
    const out = mapVariations(parent, rows);
    cacheLife("hours");
    return out;
  } catch (err) {
    throw new WpBusyError(`variations ${parentId} (${(err as Error)?.message ?? err})`);
  }
}

// Long description HTML of one product, for the quick view: list routes are read with desc=0 (no description, lighter
// for WP), so the quick view asks for it when it opens. "" = the product has none. null = WP did not answer.
async function readProductDescription(id: number, slug: string): Promise<string | null> {
  "use cache: remote";
  // tagged with the product only (productTag(slug), the tag WP clears when this product is saved): another product saved does not clear it.
  // No slug (old caller) = the whole catalog tag.
  cacheTag(slug ? productTag(slug) : PRODUCTS_TAG);
  try {
    const p: Raw = await (await get(`/products/${id}?_fields=description`)).json();
    cacheLife("days"); // WP cache-sync clears product-<slug> when the product is saved
    return typeof p.description === "string" ? p.description : "";
  } catch {
    cacheLife("failed");
    return null;
  }
}

export const getCategories = cache(readCategories); // one lookup per request
export const getProductDescription = cache(readProductDescription); // one lookup per request
export const getBrandTerms = cache(readBrandTerms); // one lookup per request
export const getProductResult = cache(readProductResult); // one lookup per request
// null = WP did not answer ([] = the product has no choices); one lookup per request
export const getVariations = cache((id: number) => orFallback<VariationRow[] | null>(readVariations(id), null, `variations ${id}`));
