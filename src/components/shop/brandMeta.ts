// src/components/shop/brandMeta.ts
// Page title of a brand page + one real brand slug for the build. Shared by /brand/<slug>/ and its static copy.
import type { Metadata } from "next";
import { getBrandBySlug, getBrands } from "@/lib/wpBrands";
import { getShopData } from "@/lib/wpShopView";

export async function brandMetadata(slug: string): Promise<Metadata> {
  // same input as the plain brand page view = the same cache entry (no extra WP call); old way when the plugin route is missing
  const data = await getShopData({ path: "", s: "", brandSlug: slug, productCat: "", titleSlug: "", brand: "", subcat: "", page: 1, perPage: 50, orderby: "", minPrice: 0, maxPrice: 0, inStock: false });
  const brand = data === "failed" ? null : data === "missing" ? await getBrandBySlug(slug) : data.brands.find((b) => b.slug === slug);
  return { title: brand?.name ?? "Brand", alternates: { canonical: `/brand/${slug}/` } };
}

// Cache Components needs at least one path at build: the first brand (WP down at build = a placeholder, which is a 404 page)
export async function firstBrandSlug(): Promise<string> {
  return (await getBrands())[0]?.slug ?? "__placeholder__";
}
