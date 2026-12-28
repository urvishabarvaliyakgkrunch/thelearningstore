// src/components/shop/categoryMeta.ts
// Page title of a category URL (/product-category/a/b/ and /product-category/a/b/page/2/): the WP category name.
// Shared by the normal category route and its static copy (product-category-static). shopMetadata: the static shop copies.
import type { Metadata } from "next";
import { findByPath } from "@/lib/categoryTree";
import { decode, plainText } from "@/lib/html";
import { getCategories } from "@/lib/wc";
import { getShopData } from "@/lib/wpShopView";
import { pageMetadata } from "@/lib/wpPageTitle";

// "a/b/page/2" -> segments ["a","b"], page 2
export function splitCategoryPath(path: string[]): { segments: string[]; page: number } {
  const at = path.indexOf("page");
  return { segments: at >= 0 ? path.slice(0, at) : path, page: at >= 0 ? Number(path[at + 1]) || 1 : 1 };
}

// Page title of the static /shop/ and /new-products/ copies (and /page/N/): the WP page title from the SAME shop-view call
// the page itself makes (same input as getShopView without filters = the same cache entry), so no separate GraphQL title
// read. Route missing / no title: the GraphQL page title as before.
export async function shopMetadata(titleSlug: "shop" | "new-products", page: number): Promise<Metadata> {
  const data = await getShopData({ path: "", s: "", brandSlug: "", productCat: "", titleSlug, brand: "", subcat: "", page, perPage: 50, orderby: titleSlug === "new-products" ? "date" : "", minPrice: 0, maxPrice: 0, inStock: false });
  const canonical = { alternates: { canonical: `/${titleSlug}/${page > 1 ? `page/${page}/` : ""}` } };
  return typeof data !== "string" && data.title ? { title: data.title, ...canonical } : pageMetadata(titleSlug, canonical);
}

export async function categoryMetadata(path: string[]): Promise<Metadata> {
  const { segments, page: n } = splitCategoryPath(path);
  // same input as the plain category view = the same cache entry (no extra WP calls); old categories read only when the plugin route is missing
  const data = await getShopData({ path: segments.join("/"), s: "", brandSlug: "", productCat: "", titleSlug: "", brand: "", subcat: "", page: n, perPage: 50, orderby: "", minPrice: 0, maxPrice: 0, inStock: false });
  if (data === "failed") return { alternates: { canonical: `/product-category/${segments.join("/")}/${n > 1 ? `page/${n}/` : ""}` } };
  const cat = findByPath(data === "missing" ? await getCategories() : data.cats, segments);
  if (!cat) return {};
  const description = plainText(cat.description).slice(0, 160);
  return {
    title: `${decode(cat.name)}${n > 1 ? ` - Page ${n}` : ""}`,
    ...(description ? { description } : {}),
    // same address for every filter / sort of this category (they show the same products in another order)
    alternates: { canonical: `${cat.path}${n > 1 ? `page/${n}/` : ""}` },
  };
}
