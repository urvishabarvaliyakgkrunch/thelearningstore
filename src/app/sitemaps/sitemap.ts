// src/app/sitemaps/sitemap.ts
// Split sitemaps: /sitemaps/sitemap/<id>.xml (index = /sitemap.xml). URLs come from the WP core sitemaps (lib/wpSitemap.ts).
import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { SITE_URL } from "@/lib/siteUrl";
import { SITEMAPS, getSitemapRows } from "@/lib/wpSitemap";
import { SITEMAP_IDS, STATIC_PAGES } from "@/lib/sitemapIds";

export async function generateSitemaps() {
  return SITEMAP_IDS.map((id) => ({ id }));
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  "use cache";
  const name = await id;
  if (name === "pages") {
    cacheLife("weeks");
    return STATIC_PAGES.map((path) => ({ url: `${SITE_URL}${path}` }));
  }
  if (!SITEMAPS[name]) return [];
  const rows = (await getSitemapRows(name)) ?? [];
  if (!rows.length) cacheLife("failed");
  else cacheLife("days");
  return rows.map((r) => ({ url: `${SITE_URL}${r.path}`, ...(r.lastmod ? { lastModified: r.lastmod } : {}) }));
}
