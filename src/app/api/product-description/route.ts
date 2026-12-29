// /api/product-description/?id=<product id>&slug=<product slug> -> { description } long description HTML for the quick view (cached by getProductDescription)
import { NextResponse } from "next/server";
import { getProductDescription } from "@/lib/wc";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = Number(params.get("id"));
  const slug = /^[a-z0-9-]{1,200}$/i.test(params.get("slug") ?? "") ? params.get("slug")! : ""; // product tag, see readProductDescription
  if (!Number.isInteger(id) || id < 1 || id > 99_999_999) return NextResponse.json({ description: "" }, { status: 400 }); // junk ids never reach WP
  const description = await getProductDescription(id, slug);
  if (description === null) return NextResponse.json({ description: "" }, { status: 502 });
  // Browser 10 min, CDN 1 hour (+1 day stale): a quick view opened again costs no function run. WP is read once per product anyway
  // (remote cache, cleared by hand with ?product=<slug>); after such a clear the CDN copy can be up to 1 hour old.
  return NextResponse.json({ description }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400" } });
}
