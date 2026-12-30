// src/lib/wcList.ts
// Small product lists the browser asks for through our API routes, cached in the shared remote cache:
// wishlist / compare (/api/products/?ids=) and the header live search (/api/search-suggest/?s=). Store API via wpFetch.
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG, SEARCH_TAG } from "@/lib/cacheTags";
import { decode, plainText } from "@/lib/html";
import { wpFetch } from "@/lib/wpFetch";
import { getSearchIds } from "@/lib/wpShop";
import type { ListProduct } from "@/types/lists";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/products`;
const read = (query: string) => wpFetch(`${API}?${query}`, { deadlineMs: 20_000, timeoutMs: 15_000 });

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed below

function map(p: Raw): ListProduct {
  const attrs: Raw[] = p.attributes ?? [];
  const terms = (a: Raw) => (a.terms ?? []).map((t: Raw) => decode(t.name)).join(", ");
  const brandAttr = attrs.find((a) => /brand/i.test(a.name ?? "") || a.taxonomy === "pa_brand");
  return {
    id: p.id,
    name: decode(p.name),
    path: new URL(p.permalink, "http://local").pathname,
    image: p.images?.[0]?.thumbnail ?? null,
    price: Number(p.prices?.price ?? 0),
    inStock: !!p.is_in_stock,
    sku: p.sku || "",
    variable: p.type === "variable",
    maxQty: p.add_to_cart?.maximum ?? 9999,
    description: plainText(p.short_description || p.description || ""),
    weight: p.formatted_weight && p.formatted_weight !== "N/A" ? p.formatted_weight : "",
    dimensions: p.formatted_dimensions && p.formatted_dimensions !== "N/A" ? p.formatted_dimensions : "",
    brand: brandAttr ? terms(brandAttr) : (p.brands ?? []).map((b: Raw) => decode(b.name)).join(", "),
    extra: attrs.filter((a) => a !== brandAttr).map((a) => `${decode(a.name)}: ${terms(a)}`).join(" | "),
  };
}

// null = WP did not answer (the route answers 502, nothing kept for long)
export async function getListProducts(ids: number[]): Promise<ListProduct[] | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  try {
    const res = await read(`include=${ids.join(",")}&per_page=${ids.length}`);
    if (!res.ok) throw new Error(`Store API ${res.status}`);
    const rows: Raw[] = await res.json();
    cacheLife("hours");
    const byId = new Map(rows.map((r) => [r.id, map(r)]));
    // keep the order the visitor added them in
    return ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  } catch {
    cacheLife("failed");
    return null;
  }
}

// Product ids in the order the AWS live search of the WordPress site shows them (the order visitors already know). null = AWS did not answer.
async function getAwsIds(term: string): Promise<number[] | null> {
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/?wc-ajax=aws_action`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ action: "aws_action", keyword: term, aws_page: "", aws_tax: "", lang: "", terms: "", typedata: "json" }).toString(),
      deadlineMs: 20_000,
      timeoutMs: 15_000,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { products?: { id?: number; parent_id?: number }[] };
    if (!Array.isArray(data.products)) return null;
    return [...new Set(data.products.map((p) => Number(p.parent_id || p.id)).filter(Boolean))];
  } catch {
    return null;
  }
}

export type Suggestion = { id: number; name: string; path: string; image: string | null; price: number; regularPrice: number; onSale: boolean; inStock: boolean; canAdd: boolean };
const LIMIT = 8;

const toSuggestion = (p: Raw): Suggestion => ({
  id: p.id as number,
  name: decode(p.name),
  path: new URL(p.permalink, "http://local").pathname,
  image: (p.images?.[0]?.thumbnail ?? null) as string | null,
  price: Number(p.prices?.price ?? 0),
  regularPrice: Number(p.prices?.regular_price ?? 0),
  onSale: !!p.on_sale,
  inStock: !!p.is_in_stock,
  // only simple products go to the cart straight from the list; the rest open the product page
  canAdd: p.type === "simple" && !!p.is_purchasable,
});

// ONE WP call: plugin route tls-shop/v1/suggest (AWS ids + Store API rows inside PHP). null = route missing (old plugin).
// WP / host busy THROWS: no old 2-call way into a rate limit.
async function readSuggestRoute(term: string): Promise<{ items: Suggestion[]; total: number } | null> {
  const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/suggest?s=${encodeURIComponent(term)}&limit=${LIMIT}`, { deadlineMs: 20_000, timeoutMs: 15_000 });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`suggest ${res.status}`);
  const d = (await res.json()) as { total?: number; products?: Raw[] };
  const items = (d.products ?? []).map(toSuggestion);
  return { items, total: Number(d.total ?? items.length) };
}

// Up to 8 products for a search word. Plugin route = 1 call; old plugin: AWS ids (else title-only ids) + Store API = 2 calls.
// null = WP did not answer.
export async function getSuggestions(term: string): Promise<{ items: Suggestion[]; total: number } | null> {
  "use cache: remote";
  cacheTag(SEARCH_TAG, PRODUCTS_TAG);
  try {
    const one = await readSuggestRoute(term);
    if (one) {
      cacheLife("hours");
      return one;
    }
    const ids = (await getAwsIds(term)) ?? (await getSearchIds(term));
    const query = ids === null ? `search=${encodeURIComponent(term)}` : ids.length ? `include=${ids.slice(0, LIMIT).join(",")}` : "";
    if (!query) {
      cacheLife("hours");
      return { items: [], total: 0 };
    }
    const res = await read(`${query}&per_page=${LIMIT}${ids ? "&orderby=include" : ""}`);
    if (!res.ok) throw new Error(`Store API ${res.status}`);
    const rows: Raw[] = await res.json();
    const items = rows.map(toSuggestion);
    cacheLife("hours");
    return { items, total: ids ? ids.length : Number(res.headers.get("x-wp-total") ?? items.length) };
  } catch {
    cacheLife("failed");
    return null;
  }
}
