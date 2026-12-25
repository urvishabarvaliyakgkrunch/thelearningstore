// src/lib/blogViews.ts
// View counts of all blog posts (plugin TLS Headless, tls-forms/v1/views), shared by every visitor for 5 minutes:
// a blog page view no longer asks WP each time. A new view (POST /view) stays live, see app/api/blog-views.
import { cacheLife, cacheTag } from "next/cache";
import { BLOG_VIEWS_TAG } from "@/lib/cacheTags";
import { wpFetch } from "@/lib/wpFetch";

export async function getBlogViews(): Promise<Record<string, number> | null> {
  "use cache: remote";
  cacheTag(BLOG_VIEWS_TAG);
  try {
    const res = await wpFetch(`${process.env.WP_URL}/wp-json/tls-forms/v1/views`, { deadlineMs: 15_000 });
    if (!res.ok) throw new Error(`views ${res.status}`);
    cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
    return (await res.json()) as Record<string, number>;
  } catch {
    cacheLife("failed");
    return null;
  }
}
