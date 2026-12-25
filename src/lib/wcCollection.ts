// src/lib/wcCollection.ts
// Store API /products/collection-data: price range (and for search the categories of the matching products) of a
// product scope in ONE call, instead of reading the 10 dearest + 10 cheapest products (2 calls) and 100 results.
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG, SEARCH_TAG, brandTag, categoryTag } from "@/lib/cacheTags";
import { wpFetch } from "@/lib/wpFetch";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/products/collection-data`;

export type CollectionScope = { category?: number; brand?: number; tag?: number; attrTerm?: { taxonomy: string; id: number }; include?: number[]; search?: string };
// min/max are EX-VAT minor units (that is what WooCommerce answers); null = no product in this scope
export type CollectionData = { range: { min: number; max: number } | null; categoryIds: number[]; failed?: true };

type Raw = { price_range?: { min_price?: string; max_price?: string } | null; taxonomy_counts?: { term: number; count: number }[] | null };

// Store API answer -> our shape (also used by the one-call search view)
export const mapCollection = (data: Raw): CollectionData => {
  const r = data.price_range;
  return {
    range: r ? { min: Number(r.min_price ?? 0), max: Number(r.max_price ?? 0) } : null,
    categoryIds: (data.taxonomy_counts ?? []).filter((t) => t.count > 0).map((t) => t.term),
  };
};

export async function getCollectionData(scope: CollectionScope, withCategories = false): Promise<CollectionData> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  if (scope.category) cacheTag(categoryTag(scope.category));
  if (scope.brand) cacheTag(brandTag(scope.brand));
  if (scope.search || scope.include) cacheTag(SEARCH_TAG);
  const params = ["calculate_price_range=true"];
  if (withCategories) params.push("calculate_taxonomy_counts[]=product_cat");
  if (scope.category) params.push(`category=${scope.category}`);
  if (scope.brand) params.push(`brand=${scope.brand}`);
  if (scope.tag) params.push(`tag=${scope.tag}`);
  if (scope.attrTerm) params.push(`attributes[0][attribute]=${scope.attrTerm.taxonomy}`, `attributes[0][term_id][]=${scope.attrTerm.id}`);
  if (scope.include) params.push(`include=${scope.include.join(",")}`);
  if (scope.search) params.push(`search=${encodeURIComponent(scope.search)}`);
  try {
    const res = await wpFetch(`${API}?${params.join("&")}`, { deadlineMs: 40_000, timeoutMs: 20_000 });
    if (!res.ok) throw new Error(`collection-data ${res.status}`);
    const data = (await res.json()) as Raw;
    cacheLife("hours");
    return mapCollection(data);
  } catch {
    cacheLife("failed");
    return { range: null, categoryIds: [], failed: true };
  }
}
