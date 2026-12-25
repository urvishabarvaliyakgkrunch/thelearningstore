// src/app/api/blog-views/route.ts
// Blog view counter (plugin tls-forms/v1). GET = counts of all posts (cached 5 min, lib/blogViews.ts), POST {slug} = count one view (live).
import { NextResponse, type NextRequest } from "next/server";
import { getBlogViews } from "@/lib/blogViews";
import { wpFetch } from "@/lib/wpFetch";

const NO_STORE = { "Cache-Control": "no-store" };
const base = () => `${process.env.WP_URL}/wp-json/tls-forms/v1`;

// Counts of all posts from the shared cache (5 min); the browser may keep them 1 minute
export async function GET() {
  const views = await getBlogViews();
  if (!views) return NextResponse.json({}, { status: 502, headers: NO_STORE });
  return NextResponse.json(views, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" } });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { slug?: unknown } | null;
  const slug = typeof body?.slug === "string" ? body.slug.slice(0, 200) : "";
  if (!slug) return NextResponse.json({}, { status: 400, headers: NO_STORE });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  try {
    const res = await wpFetch(`${base()}/view`, {
      method: "POST", cache: "no-store", deadlineMs: 15_000, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, ip }),
    });
    return NextResponse.json(res.ok ? await res.json() : {}, { status: res.ok ? 200 : 502, headers: NO_STORE });
  } catch {
    return NextResponse.json({}, { status: 502, headers: NO_STORE });
  }
}
