// src/lib/wpTags.ts
// Product tag (WP taxonomy product_tag) by slug, for the /product-tag/<slug>/ pages (the "Tags:" links on a product).
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";
import { WpBusyError } from "@/lib/keepLastGood";

export type ProductTag = { id: number; slug: string; name: string; href: string };

// null = no such tag (404). WP busy THROWS (lib/keepLastGood.ts): a failed read was cached as null = a 404 page for hours
// (/product-tag/skills/ has 7 products). Callers outside "use cache" wrap it in orFallback().
export async function getTagBySlug(slug: string): Promise<ProductTag | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  try {
    const t = (await wpQuery<{ productTag: { databaseId: number; slug: string; name: string; uri: string } | null }>(
      `query($slug:ID!){ productTag(id:$slug, idType:SLUG){ databaseId slug name uri } }`, { slug },
    )).productTag;
    cacheLife("hours");
    return t ? { id: t.databaseId, slug: t.slug, name: decode(t.name), href: t.uri } : null;
  } catch (err) {
    throw new WpBusyError(`product-tag ${slug} (${(err as Error)?.message ?? err})`);
  }
}
