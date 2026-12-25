// src/lib/wpPageTitle.ts
// Title of a WP page (Pages > Cart, Brands, Contact Us ...) via WPGraphQL, so renaming it in WP renames it here.
// Cached "weeks" with tags wp-pages / wp-page-<slug>; a failed read returns "" (cached 1 minute, UI shows no title).
import { cache } from "react";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { WP_PAGES_TAG, wpPageTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";

async function readPageTitle(slug: string): Promise<string> {
  "use cache: remote";
  cacheTag(WP_PAGES_TAG, wpPageTag(slug));
  try {
    // by slug (`name`), because the WooCommerce shop page does not resolve by URI in WPGraphQL
    const p = (await wpQuery<{ pages: { nodes: { title: string }[] } }>(`query($slug:String!){ pages(first:1, where:{name:$slug}){ nodes{ title } } }`, { slug })).pages.nodes[0];
    if (!p?.title) throw new Error("page not found");
    cacheLife("weeks");
    return decode(p.title);
  } catch {
    cacheLife("failed");
    return "";
  }
}

// For generateMetadata: no title from WP = the site default title
export async function pageMetadata(slug: string, extra: Metadata = {}): Promise<Metadata> {
  const title = await getPageTitle(slug);
  return { ...(title ? { title } : {}), ...extra };
}
export const getPageTitle = cache(readPageTitle); // one lookup per request
