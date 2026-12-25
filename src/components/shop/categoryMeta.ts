// src/components/shop/categoryMeta.ts
// Page title of a category URL (/product-category/a/b/ and /product-category/a/b/page/2/): the WP category name.
// Shared by the normal category route and its static copy (product-category-static).
import type { Metadata } from "next";
import { findByPath } from "@/lib/categoryTree";
import { decode } from "@/lib/html";
import { getCategories } from "@/lib/wc";
import { getShopData } from "@/lib/wpShopView";

// "a/b/page/2" -> segments ["a","b"], page 2
export function splitCategoryPath(path: string[]): { segments: string[]; page: number } {
  const at = path.indexOf("page");
  return { segments: at >= 0 ? path.slice(0, at) : path, page: at >= 0 ? Number(path[at + 1]) || 1 : 1 };
}

export async function categoryMetadata(path: string[]): Promise<Metadata> {
  const { segments, page: n } = splitCategoryPath(path);
  // same input as the plain category view = the same cache entry (no extra WP calls); old categories read only when the plugin route is missing
  const data = await getShopData({ path: segments.join("/"), s: "", brandSlug: "", productCat: "", titleSlug: "", brand: "", subcat: "", page: n, perPage: 50, orderby: "", minPrice: 0, maxPrice: 0, inStock: false });
  const cat = findByPath(data ? data.cats : await getCategories(), segments);
  if (!cat) return {};
  return { title: `${decode(cat.name)}${n > 1 ? ` - Page ${n}` : ""}` };
}
