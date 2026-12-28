// src/components/shop/colorMeta.ts
// /color/<slug>/ (+ /page/N/): products of one Color term, like WP (/color/blue/). Shared by the page and its static copy.
import type { Metadata } from "next";
import { getAttrTerm } from "@/lib/wpAttrTerms";
import { splitTagPath } from "./tagMeta";

export const COLOR_TAXONOMY = "pa_color";

// ["blue"] or ["blue","page","2"]
export const splitColorPath = splitTagPath;

export async function colorMetadata(path: string[]): Promise<Metadata> {
  const { slug, page } = splitColorPath(path);
  const term = await getAttrTerm(COLOR_TAXONOMY, slug);
  return term ? { title: `${term.name}${page > 1 ? ` - Page ${page}` : ""}`, alternates: { canonical: `${term.href}${page > 1 ? `page/${page}/` : ""}` } } : {};
}
