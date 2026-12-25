// src/app/api/search-suggest/route.ts
// /api/search-suggest/?s=word -> up to 8 products for the header live search (same rule as the /search/ page:
// title-only ids from the TLS Headless plugin, else Store API search). Cached per word (lib/wcList.ts).
import { NextResponse } from "next/server";
import { cleanSearch } from "@/lib/searchTerm";
import { getSuggestions } from "@/lib/wcList";

export async function GET(request: Request) {
  const term = cleanSearch(new URL(request.url).searchParams.get("s") ?? "");
  if (term.length < 2) return NextResponse.json({ items: [], total: 0 });
  const data = await getSuggestions(term);
  if (!data) return NextResponse.json({ items: [], total: 0 }, { status: 502 });
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
