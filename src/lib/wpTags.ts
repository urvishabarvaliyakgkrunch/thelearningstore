// src/lib/wpTags.ts
// Product tag (WP taxonomy product_tag) by slug, for the /product-tag/<slug>/ pages (the "Tags:" links on a product).
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";

export type ProductTag = { id: number; slug: string; name: string; href: string };

// null = no such tag (404). A failed WP read is kept 1 minute only.
export async function getTagBySlug(slug: string): Promise<ProductTag | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  try {
    const t = (await wpQuery<{ productTag: { databaseId: number; slug: string; name: string; uri: string } | null }>(
      `query($slug:ID!){ productTag(id:$slug, idType:SLUG){ databaseId slug name uri } }`, { slug },
    )).productTag;
    cacheLife("hours");
    return t ? { id: t.databaseId, slug: t.slug, name: decode(t.name), href: t.uri } : null;
  } catch {
    cacheLife("failed");
    return null;
  }
}
