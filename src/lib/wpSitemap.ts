// src/lib/wpSitemap.ts
// Sitemap URLs from the WordPress core sitemaps (wp-sitemap-*.xml): ONE WP call per file (all 1961 products in one file),
// so the sitemap never reads the catalog itself. Cached "days", tag seo (+ products / categories / brands / blog-list).
import { cacheLife, cacheTag } from "next/cache";
import { BLOG_LIST_TAG, BRANDS_TAG, CATEGORIES_TAG, PRODUCTS_TAG, SEO_TAG } from "@/lib/cacheTags";
import { wpFetch } from "@/lib/wpFetch";
import { WpBusyError } from "@/lib/keepLastGood";

export type SitemapRow = { path: string; lastmod?: string };

// sitemap id -> WP sitemap file prefixes (a prefix with -1, -2 ... files is read in full) + the Next tag that clears it
export const SITEMAPS: Record<string, { files: string[]; tag: string }> = {
  products: { files: ["posts-product"], tag: PRODUCTS_TAG },
  categories: { files: ["taxonomies-product_cat"], tag: CATEGORIES_TAG },
  brands: { files: ["taxonomies-product_brand"], tag: BRANDS_TAG }, // pa_brand has the same /brand/<slug>/ addresses: left out
  tags: { files: ["taxonomies-product_tag"], tag: PRODUCTS_TAG },
  colors: { files: ["taxonomies-pa_color"], tag: PRODUCTS_TAG },
  blog: { files: ["posts-post", "taxonomies-category", "taxonomies-post_tag"], tag: BLOG_LIST_TAG },
};

const base = () => process.env.WP_URL ?? "";
// wpFetch turns WP links into paths (hideWp.ts); a full URL that is left is cut to its path too
const pathOf = (loc: string) => {
  try {
    return new URL(loc, "http://x").pathname;
  } catch {
    return "";
  }
};

async function readXml(file: string): Promise<string | null> {
  const res = await wpFetch(`${base()}/${file}`, { deadlineMs: 20_000, timeoutMs: 15_000 });
  return res.ok ? res.text() : null;
}

// WP did not answer = THROWS WpBusyError: nothing cached, the last good sitemap stays (an empty one told Google the URLs were gone)
export async function getSitemapRows(id: string): Promise<SitemapRow[]> {
  "use cache: remote";
  const map = SITEMAPS[id];
  if (!map) return [];
  cacheTag(SEO_TAG, map.tag);
  try {
    const index = await readXml("wp-sitemap.xml");
    if (index === null) throw new Error("no sitemap index");
    const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1]).replace(/^\//, ""))
      .filter((f) => map.files.some((p) => new RegExp(`^wp-sitemap-${p}-\\d+\\.xml$`).test(f)));
    const rows: SitemapRow[] = [];
    for (const xml of await Promise.all(files.map(readXml))) {
      if (xml === null) throw new Error("sitemap file failed");
      for (const m of xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)) {
        const path = pathOf(m[1]);
        if (path) rows.push({ path, lastmod: m[2] });
      }
    }
    cacheLife("days");
    return rows;
  } catch (err) {
    throw new WpBusyError(`sitemap ${id} (${(err as Error)?.message ?? err})`);
  }
}
