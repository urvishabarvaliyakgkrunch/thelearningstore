// /api/product-description/?id=<product id> -> { description } long description HTML for the quick view (cached by getProductDescription)
import { NextResponse } from "next/server";
import { getProductDescription } from "@/lib/wc";

export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!(id > 0)) return NextResponse.json({ description: "" }, { status: 400 });
  const description = await getProductDescription(id);
  if (description === null) return NextResponse.json({ description: "" }, { status: 502 });
  return NextResponse.json({ description }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
