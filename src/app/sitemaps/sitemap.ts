// src/app/sitemaps/sitemap.ts
// Split sitemaps: /sitemaps/sitemap/<id>.xml (index = /sitemap.xml). URLs come from the WP core sitemaps (lib/wpSitemap.ts).
import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";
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
  // WP busy: the error goes up (nothing cached, the last good sitemap stays); only at build an empty one, so a 429 cannot fail the deploy
  const rows = await getSitemapRows(name).catch((err: unknown) => {
    unstable_rethrow(err);
    if (process.env.NEXT_PHASE !== "phase-production-build") throw err;
    return [];
  });
  if (!rows.length) cacheLife("failed");
  else cacheLife("days");
  return rows.map((r) => ({ url: `${SITE_URL}${r.path}`, ...(r.lastmod ? { lastModified: r.lastmod } : {}) }));
}
