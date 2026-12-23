// src/app/api/revalidate/route.ts
// Clears cached WordPress data on demand, so a change shows up without waiting out the cache window.
//
// /api/revalidate/?secret=<REVALIDATE_SECRET>[&tag=<tag>][&mode=max]
//   (no tag) / tag=products -> catalog   | tag=all -> EVERY tag in lib/cacheTags.ts
//   tag=global | categories | home-page | blog-list | wp-pages | seo
//   ?blog=slug1,slug2       -> only those blog posts (+ blog list)
// &mode=max keeps serving the old copy while it refreshes (use on the live site).

import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import * as cacheTags from "@/lib/cacheTags";

const ALL_TAGS = [
  ...new Set(Object.values(cacheTags).filter((v) => typeof v === "string") as string[]),
];

function clearCache(request: Request) {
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

  const blogs = (url.searchParams.get("blog") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 500);
  if (blogs.length) {
    for (const slug of blogs) revalidateTag(cacheTags.blogPostTag(slug), profile);
    revalidateTag(cacheTags.BLOG_LIST_TAG, profile);
    return NextResponse.json({ blogs_cleared: blogs, mode: blocking ? "now" : "max" });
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
