// src/components/shop/tagMeta.ts
// Shared by /product-tag/<slug>/ and its static copy: path split, page title, one real tag slug for the build.
import type { Metadata } from "next";
import { wpQuery } from "@/lib/wpGraphql";
import { getTagBySlug } from "@/lib/wpTags";
import { orFallback } from "@/lib/keepLastGood";

// ["slug"] or ["slug","page","2"]
export function splitTagPath(path: string[]): { slug: string; page: number } {
  const at = path.indexOf("page");
  return { slug: path[0], page: at >= 0 ? Number(path[at + 1]) || 1 : 1 };
}

export async function tagMetadata(path: string[]): Promise<Metadata> {
  const { slug, page } = splitTagPath(path);
  const tag = await orFallback(getTagBySlug(slug), null, `tag title ${slug}`); // WP busy: default title
  return tag ? { title: `${tag.name}${page > 1 ? ` - Page ${page}` : ""}`, alternates: { canonical: `${tag.href}${page > 1 ? `page/${page}/` : ""}` } } : {};
}

// Cache Components needs at least one path at build: the first tag that has products (WP down = a placeholder, a 404 page)
export async function firstTagSlug(): Promise<string> {
  try {
    const data = await wpQuery<{ productTags: { nodes: { slug: string }[] } }>(`{ productTags(first: 1, where: { hideEmpty: true }) { nodes { slug } } }`);
    return data.productTags.nodes[0]?.slug ?? "__placeholder__";
  } catch {
    return "__placeholder__";
  }
}
