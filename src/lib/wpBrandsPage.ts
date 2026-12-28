// src/lib/wpBrandsPage.ts
// Brands page heading = ACF field `brand_title` on the WP page "Brands" (same rule as the WP theme: ACF, else page title).
// GraphQL: page > template (TLS Brands) > brandPage > brandTitle. If it is empty or fails, the WP page title is used.
// Tags wp-pages + wp-page-brands, weeks.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { WP_PAGES_TAG, wpPageTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";
import { getPageTitle } from "@/lib/wpPageTitle";
import { getBrands, type Brand } from "@/lib/wpBrands";
import { wpFetch } from "@/lib/wpFetch";
import { BRANDS_TAG } from "@/lib/cacheTags";

export async function getBrandsHeading(): Promise<string> {
  "use cache: remote";
  cacheTag(WP_PAGES_TAG, wpPageTag("brands"));
  try {
    // the ACF group is attached to the page template "TLS Brands", so it is read through `template`
    const t = (await wpQuery<{ page: { template?: { brandPage?: { brandTitle?: string | null } | null } | null } | null }>(`{ page(id:"brands", idType:URI){ template{ ... on Template_TLSBrands{ brandPage{ brandTitle } } } } }`)).page?.template?.brandPage?.brandTitle;
    if (t?.trim()) {
      cacheLife("weeks");
      return decode(t.trim());
    }
  } catch {
    /* field not exposed yet: use the page title */
  }
  const title = await getPageTitle("brands");
  if (title) cacheLife("weeks");
  else cacheLife("failed");
  return title;
}

// The whole Brands page in ONE WP call (plugin route tls-shop/v1/brands-page): all brands, heading (ACF, else page title), page title.
// Route missing / failed: the separate reads above (brands list, heading, title).
// failed = WP / host busy: no old reads, the page throws (outside `next build`) so the CDN keeps the last good copy
export type BrandsPageData = { brands: Brand[]; heading: string; title: string; failed?: true };

async function readBrandsPage(): Promise<BrandsPageData | "missing" | "failed"> {
  "use cache: remote";
  cacheTag(BRANDS_TAG, WP_PAGES_TAG, wpPageTag("brands"));
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/brands-page`, { deadlineMs: 20_000, timeoutMs: 15_000 });
    if (res.status === 404) {
      cacheLife("failed");
      return "missing";
    }
    if (!res.ok) throw new Error(`brands-page ${res.status}`);
    const d = (await res.json()) as { brands: Brand[]; heading: string; title: string };
    if (!d.brands.length) throw new Error("no brands");
    cacheLife("weeks");
    const title = decode(d.title ?? "");
    return { brands: d.brands.map((b) => ({ ...b, name: decode(b.name), image: b.image ?? "" })), heading: decode(d.heading?.trim() || title), title };
  } catch {
    cacheLife("failed");
    return "failed";
  }
}

export const getBrandsPage = cache(async (): Promise<BrandsPageData> => {
  const one = await readBrandsPage();
  if (one === "failed") return { brands: [], heading: "", title: "", failed: true };
  if (one !== "missing") return one;
  // plugin route missing: the old reads
  const [brands, heading] = await Promise.all([getBrands(), getBrandsHeading()]);
  return { brands, heading, title: heading, ...(brands.length ? {} : { failed: true as const }) };
});
