// src/components/shop/colorMeta.ts
// /color/<slug>/ (+ /page/N/): products of one Color term, like WP (/color/blue/). Shared by the page and its static copy.
import type { Metadata } from "next";
import { getAttrTerm } from "@/lib/wpAttrTerms";
import { orFallback } from "@/lib/keepLastGood";
import { getShopData, plainTermInput } from "@/lib/wpShopView";
import { splitTagPath } from "./tagMeta";

export const COLOR_TAXONOMY = "pa_color";

// ["blue"] or ["blue","page","2"]
export const splitColorPath = splitTagPath;

export async function colorMetadata(path: string[]): Promise<Metadata> {
  const { slug, page } = splitColorPath(path);
  // the page's own shop-view entry (same input = no extra WP call); an old plugin without colour support: the attribute term reads
  const data = await getShopData(plainTermInput({ attr: { taxonomy: COLOR_TAXONOMY, slug } }, page));
  const term = typeof data !== "string" ? data.attrTerm : data === "missing" ? await orFallback(getAttrTerm(COLOR_TAXONOMY, slug), null, `colour title ${slug}`) : null; // WP busy: default title
  return term ? { title: `${term.name}${page > 1 ? ` - Page ${page}` : ""}`, alternates: { canonical: `${term.href}${page > 1 ? `page/${page}/` : ""}` } } : {};
}
