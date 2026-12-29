// src/lib/wpPageTitle.ts
// Title of a WP page (Pages > Cart, Brands, Contact Us ...) via WPGraphQL, so renaming it in WP renames it here.
// Cached "weeks" with tags wp-pages / wp-page-<slug>; no such page = "" (hours); a failed read is never cached (keepLastGood.ts).
import { cache } from "react";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { WP_PAGES_TAG, wpPageTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";
import { WpBusyError, lastGoodOr } from "@/lib/keepLastGood";

async function readPageTitle(slug: string): Promise<string> {
  "use cache: remote";
  cacheTag(WP_PAGES_TAG, wpPageTag(slug));
  try {
    // by slug (`name`), because the WooCommerce shop page does not resolve by URI in WPGraphQL
    const p = (await wpQuery<{ pages: { nodes: { title: string }[] } }>(`query($slug:String!){ pages(first:1, where:{name:$slug}){ nodes{ title } } }`, { slug })).pages.nodes[0];
    if (!p?.title) {
      cacheLife("hours"); // WP answered: there is no such page (a real answer, not a failure)
      return "";
    }
    cacheLife("weeks");
    return decode(p.title);
  } catch (err) {
    throw new WpBusyError(`page title ${slug} (${(err as Error)?.message ?? err})`); // nothing cached: the last good copy stays
  }
}

// For generateMetadata: no title from WP = the site default title
export async function pageMetadata(slug: string, extra: Metadata = {}): Promise<Metadata> {
  const title = await getPageTitle(slug);
  return { ...(title ? { title } : {}), ...extra };
}
export const getPageTitle = cache((slug: string) => lastGoodOr(readPageTitle(slug), "", `page title ${slug}`)); // one lookup per request
