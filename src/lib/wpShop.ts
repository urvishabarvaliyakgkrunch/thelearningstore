// src/lib/wpShop.ts
// Reads from the "TLS Shop (Headless)" WP plugin (tls-shop/v1). Each is ONE cached call; when the plugin is not
// installed (404) the callers fall back (alphabetical categories, Store API search, no brand filter).
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { BRANDS_TAG, CATEGORIES_TAG, PRODUCTS_TAG, SEARCH_TAG, categoryTag } from "@/lib/cacheTags";
import { wpFetch } from "@/lib/wpFetch";

const API = `${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1`;

async function read<T>(path: string): Promise<T> {
  const res = await wpFetch(`${API}${path}`, { deadlineMs: 40_000, timeoutMs: 20_000 });
  if (!res.ok) throw new Error(`tls-shop ${res.status}`);
  return (await res.json()) as T;
}

// term id -> rank, same order as the WP theme sidebar (empty when the plugin is missing)
async function readCategoryOrder(): Promise<Record<string, number>> {
  "use cache: remote";
  cacheTag(CATEGORIES_TAG);
  try {
    const data = await read<{ order: Record<string, number> }>("/category-order");
    cacheLife("weeks");
    return data.order;
  } catch {
    cacheLife("failed");
    return {};
  }
}

// Title-only matches (same rule as the live theme search). null = plugin missing -> use Store API search instead
export async function getSearchIds(term: string, category?: number): Promise<number[] | null> {
  "use cache: remote";
  cacheTag(SEARCH_TAG, PRODUCTS_TAG);
  if (category) cacheTag(categoryTag(category));
  try {
    const data = await read<{ ids: number[] }>(`/search?s=${encodeURIComponent(term)}${category ? `&category=${category}` : ""}`);
    cacheLife("hours");
    return data.ids;
  } catch {
    cacheLife("failed");
    return null;
  }
}

export type BrandCount = { id: number; slug: string; name: string; count: number };

// Brands that have products in this category (0 = whole shop), for the sidebar filter
export async function getBrandCounts(category = 0): Promise<BrandCount[]> {
  "use cache: remote";
  cacheTag(BRANDS_TAG, PRODUCTS_TAG);
  if (category) cacheTag(categoryTag(category));
  try {
    const data = await read<{ brands: BrandCount[] }>(`/brand-counts${category ? `?category=${category}` : ""}`);
    cacheLife("hours");
    return data.brands;
  } catch {
    cacheLife("failed");
    return [];
  }
}
export const getCategoryOrder = cache(readCategoryOrder); // one lookup per request
