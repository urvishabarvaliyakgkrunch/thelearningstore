// src/app/sitemap.xml/route.ts
// Sitemap index: lists the split sitemaps of app/sitemaps/sitemap.ts. No WP call (fixed list), served as a static file.
import { SITE_URL } from "@/lib/siteUrl";
import { SITEMAP_IDS } from "@/lib/sitemapIds";

export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${SITEMAP_IDS.map((id) => `<sitemap><loc>${SITE_URL}/sitemaps/sitemap/${id}.xml</loc></sitemap>`).join("")}</sitemapindex>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
