// /api/product-description/?id=<product id>&slug=<product slug> -> { description } long description HTML for the quick view (cached by getProductDescription)
import { NextResponse } from "next/server";
import { getProductDescription } from "@/lib/wc";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = Number(params.get("id"));
  const slug = /^[a-z0-9-]{1,200}$/i.test(params.get("slug") ?? "") ? params.get("slug")! : ""; // product tag, see readProductDescription
  if (!(id > 0)) return NextResponse.json({ description: "" }, { status: 400 });
  const description = await getProductDescription(id, slug);
  if (description === null) return NextResponse.json({ description: "" }, { status: 502 });
  return NextResponse.json({ description }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
