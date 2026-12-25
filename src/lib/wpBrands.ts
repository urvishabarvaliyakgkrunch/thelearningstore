// src/lib/wpBrands.ts
// Brands (WP taxonomy product_brand) from WPGraphQL: one list read, shared by /brands/ and every /brand/<slug>/ page.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { BRANDS_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";

export type Brand = { id: number; slug: string; name: string; href: string; image: string };
export type BrandGroup = { letter: string; items: Brand[] };

const QUERY = `query($after:String){ productBrands(first:100, after:$after, where:{hideEmpty:false, orderby:NAME, order:ASC}){
  pageInfo{hasNextPage endCursor} nodes{ databaseId slug name uri image{sourceUrl} } } }`;
type Res = { productBrands: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: { databaseId: number; slug: string; name: string; uri: string; image?: { sourceUrl?: string } | null }[] } };

const letterOf = (name: string) => (/^[a-z]/i.test(name) ? name[0].toUpperCase() : "#");

// All brands, A-Z (WP has about 100). Empty brands are listed too: the WP /brands/ page shows them (hide_empty off).
async function readBrands(): Promise<Brand[]> {
  "use cache: remote";
  cacheTag(BRANDS_TAG);
  try {
    const out: Brand[] = [];
    let after: string | null = null;
    for (let i = 0; i < 5; i++) {
      const data: Res["productBrands"] = (await wpQuery<Res>(QUERY, { after })).productBrands;
      for (const n of data.nodes) out.push({ id: n.databaseId, slug: n.slug, name: decode(n.name), href: n.uri, image: n.image?.sourceUrl ?? "" });
      if (!data.pageInfo.hasNextPage) break;
      after = data.pageInfo.endCursor;
    }
    if (!out.length) throw new Error("no brands");
    cacheLife("weeks");
    return out;
  } catch {
    cacheLife("failed");
    return [];
  }
}

export const getBrandBySlug = async (slug: string) => (await getBrands()).find((b) => b.slug === slug) ?? null;

export function groupByLetter(brands: Brand[]): BrandGroup[] {
  const map = new Map<string, Brand[]>();
  for (const b of brands) map.set(letterOf(b.name), [...(map.get(letterOf(b.name)) ?? []), b]);
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([letter, items]) => ({ letter, items }));
}
export const getBrands = cache(readBrands); // one lookup per request
