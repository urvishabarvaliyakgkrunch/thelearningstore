// src/app/api/products/route.ts
// /api/products/?ids=1,2,3 -> small product list for the wishlist, compare page and compare dock (cached, lib/wcList.ts)
import { NextResponse } from "next/server";
import { getListProducts } from "@/lib/wcList";

export async function GET(request: Request) {
  // sorted + unique for the cache key; the answer keeps the visitor's order
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").split(",").map(Number).filter((n) => n > 0))].slice(0, 24);
  if (ids.length === 0) return NextResponse.json([]);
  const rows = await getListProducts([...ids].sort((a, b) => a - b));
  if (!rows) return NextResponse.json([], { status: 502 });
  const byId = new Map(rows.map((r) => [r.id, r]));
  return NextResponse.json(ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])), { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
