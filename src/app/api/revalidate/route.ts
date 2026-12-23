// src/app/api/revalidate/route.ts
// Clears cached WordPress data on demand, so a change shows up without waiting out the cache window.
//
// /api/revalidate/?secret=<REVALIDATE_SECRET>[&tag=<tag>][&mode=max]
//
// Everything
//   (no tag) / tag=products -> catalog: /shop, /product-category, /product/[slug], category menu data
//   tag=all                 -> EVERY tag in lib/cacheTags.ts
// Layout (every page)
//   tag=global              -> header + menus + footer (one WP call)
//   tag=header | main-menu | footer
// Home /
//   tag=home-page | categories | products
// Content pages
//   tag=wp-pages            -> /about-us, /delivery, /privacy, /terms-conditions
//   ?page=about-us,delivery -> only those WP pages
//   tag=blog-list | ?blog=slug1,slug2 -> blog list / only those posts (+ list)
// Shop / product
//   tag=categories | ?category=<id>,<id> | ?product=slug1,slug2 | tag=seo
//
// &mode=max keeps serving the old copy while it refreshes (use on the live site).
// Several lists in one call (?product=a&page=about-us) are all cleared. POST also takes a JSON body:
//   {"products":["a","b"],"pages":["about-us"],"blogs":["x"],"categories":[12]}

import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import * as cacheTags from "@/lib/cacheTags";
import { forgetBadAnswers } from "@/lib/wpFetch";

const ALL_TAGS = [
  ...new Set(Object.values(cacheTags).filter((v) => typeof v === "string") as string[]),
];

// Lists from ?name=a,b,c AND/OR a JSON POST body {"products":["a"],"pages":["about-us"],"blogs":[..],"categories":[1,2]}
// (trimmed, unique, max 500 each). Used by a WP "cache-sync" hook that sends many slugs at once.
const BODY_KEYS: Record<string, string> = { blog: "blogs", product: "products", page: "pages", category: "categories" };
type Body = Record<string, unknown>;

function toList(value: unknown): string[] {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  return [...new Set(raw.map((s) => String(s).trim()).filter(Boolean))].slice(0, 500);
}
const list = (url: URL, body: Body | null, name: string) =>
  toList([...toList(url.searchParams.get(name)), ...toList(body?.[BODY_KEYS[name]])]);

async function clearCache(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "REVALIDATE_SECRET is not set in .env.local." }, { status: 500 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("secret") !== secret) {
    return NextResponse.json({ error: "Bad secret." }, { status: 401 });
  }

  // "now" drops the cache outright; "max" serves the old copy while it refreshes
  const blocking = url.searchParams.get("mode") !== "max";
  const profile = blocking ? { expire: 0 } : ("max" as const);

  // Remembered 404/403 answers of WP (lib/wpFetch.ts) go too: a product / page just added must show at once.
  // Only this server instance is cleared; other instances forget theirs within 10 minutes.
  forgetBadAnswers();

  // Only the named products / categories / WP pages / blog posts; the rest of the cache stays
  const body = request.method === "POST" ? ((await request.json().catch(() => null)) as Body | null) : null;
  const blogs = list(url, body, "blog");
  const products = list(url, body, "product");
  const pages = list(url, body, "page");
  const categories = list(url, body, "category");
  if (blogs.length || products.length || pages.length || categories.length) {
    for (const slug of blogs) revalidateTag(cacheTags.blogPostTag(slug), profile);
    if (blogs.length) revalidateTag(cacheTags.BLOG_LIST_TAG, profile);
    for (const slug of products) revalidateTag(cacheTags.productTag(slug), profile);
    for (const slug of pages) revalidateTag(cacheTags.wpPageTag(slug), profile);
    for (const id of categories) revalidateTag(cacheTags.categoryTag(id), profile);
    return NextResponse.json({
      blogs_cleared: blogs,
      products_cleared: products,
      pages_cleared: pages,
      categories_cleared: categories,
      mode: blocking ? "now" : "max",
      clearedAt: new Date().toISOString(),
    });
  }

  const tag: string = url.searchParams.get("tag") ?? cacheTags.PRODUCTS_TAG;
  for (const name of tag === "all" ? ALL_TAGS : [tag]) revalidateTag(name, profile);

  return NextResponse.json({
    cleared: tag === "all" ? ALL_TAGS : tag,
    mode: blocking ? "now" : "max",
    clearedAt: new Date().toISOString(),
  });
}

// GET so the URL can be opened in a browser tab (secret lands in history: on live use POST)
export async function GET(request: Request) {
  return clearCache(request);
}

export async function POST(request: Request) {
  return clearCache(request);
}
