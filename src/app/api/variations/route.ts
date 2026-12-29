// src/app/api/variations/route.ts
// /api/variations/?id=<variable product id> -> choices for the quick view (cached by getVariations)
import { NextResponse } from "next/server";
import { getVariations } from "@/lib/wc";

export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1 || id > 99_999_999) return NextResponse.json([], { status: 400 }); // junk ids never reach WP
  const rows = await getVariations(id);
  // WP busy: never kept by the CDN (an empty answer was: the quick view had no options for minutes)
  if (!rows) return NextResponse.json([], { status: 502, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(rows, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
