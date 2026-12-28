// src/lib/wpAttrTerms.ts
// One term of a WooCommerce product attribute (Color: Blue) for the /color/<slug>/ pages (the "Additional information" links).
// Store API: /products/attributes (taxonomy -> id) then /products/attributes/<id>/terms. Cached like every other WP read.
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpFetch } from "@/lib/wpFetch";
import { WpBusyError } from "@/lib/keepLastGood";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1`;

// Attributes that have an archive page here: taxonomy -> first part of the address (same as WP: /color/blue/)
export const ATTR_ROUTES: Record<string, string> = { pa_color: "color" };

export type AttrTerm = { id: number; slug: string; name: string; taxonomy: string; attrName: string; href: string };

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed below

async function read(path: string): Promise<{ rows: Raw[]; pages: number }> {
  const res = await wpFetch(`${API}${path}`, { deadlineMs: 40_000, timeoutMs: 20_000 });
  if (!res.ok) throw new Error(`Store API ${res.status}`);
  return { rows: (await res.json()) as Raw[], pages: Number(res.headers.get("x-wp-totalpages") ?? 1) };
}

// null = no such attribute / term (404). WP busy THROWS (lib/keepLastGood.ts), never a cached 404; outside "use cache" use orFallback().
export async function getAttrTerm(taxonomy: string, slug: string): Promise<AttrTerm | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  const route = ATTR_ROUTES[taxonomy];
  try {
    const attr = route ? (await read("/products/attributes")).rows.find((a) => a.taxonomy === taxonomy) : undefined;
    if (!attr) {
      cacheLife("hours");
      return null;
    }
    // terms come 100 per page; a colour list is far smaller, 5 pages is a hard stop
    for (let page = 1; page <= 5; page++) {
      const { rows, pages } = await read(`/products/attributes/${attr.id}/terms?per_page=100&page=${page}`);
      const t = rows.find((r) => r.slug === slug);
      if (t) {
        cacheLife("hours");
        return { id: t.id, slug: t.slug, name: decode(t.name), taxonomy, attrName: decode(attr.name), href: `/${route}/${t.slug}/` };
      }
      if (page >= pages) break;
    }
    cacheLife("hours");
    return null;
  } catch (err) {
    throw new WpBusyError(`attribute term ${taxonomy}/${slug} (${(err as Error)?.message ?? err})`);
  }
}

// Build time only: one real term slug, because Cache Components needs at least one path (WP down = a placeholder, a 404 page)
export async function firstAttrTermSlug(taxonomy: string): Promise<string> {
  try {
    const attr = (await read("/products/attributes")).rows.find((a) => a.taxonomy === taxonomy);
    if (!attr) return "__placeholder__";
    return (await read(`/products/attributes/${attr.id}/terms?per_page=1&hide_empty=true`)).rows[0]?.slug ?? "__placeholder__";
  } catch {
    return "__placeholder__";
  }
}
