// src/app/api/products/route.ts
// /api/products/?ids=1,2,3 -> small product list for the wishlist, compare page and compare dock
import { NextResponse } from "next/server";
import { decode, plainText } from "@/lib/html";
import type { ListProduct } from "@/types/lists";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/products`;

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed below

function map(p: Raw): ListProduct {
  const attrs: Raw[] = p.attributes ?? [];
  const terms = (a: Raw) => (a.terms ?? []).map((t: Raw) => decode(t.name)).join(", ");
  const brandAttr = attrs.find((a) => /brand/i.test(a.name ?? "") || a.taxonomy === "pa_brand");
  return {
    id: p.id,
    name: decode(p.name),
    path: new URL(p.permalink).pathname,
    image: p.images?.[0]?.thumbnail ?? null,
    price: Number(p.prices?.price ?? 0),
    inStock: !!p.is_in_stock,
    sku: p.sku || "",
    maxQty: p.add_to_cart?.maximum ?? 9999,
    description: plainText(p.short_description || p.description || ""),
    weight: p.formatted_weight && p.formatted_weight !== "N/A" ? p.formatted_weight : "",
    dimensions: p.formatted_dimensions && p.formatted_dimensions !== "N/A" ? p.formatted_dimensions : "",
    brand: brandAttr ? terms(brandAttr) : (p.brands ?? []).map((b: Raw) => decode(b.name)).join(", "),
    extra: attrs.filter((a) => a !== brandAttr).map((a) => `${decode(a.name)}: ${terms(a)}`).join(" | "),
  };
}

export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "").split(",").map(Number).filter((n) => n > 0).slice(0, 24);
  if (ids.length === 0) return NextResponse.json([]);
  const res = await fetch(`${API}?include=${ids.join(",")}&per_page=${ids.length}`, { next: { revalidate: 300 } });
  if (!res.ok) return NextResponse.json([], { status: 502 });
  const rows: Raw[] = await res.json();
  const byId = new Map(rows.map((r) => [r.id, map(r)]));
  // keep the order the visitor added them in
  return NextResponse.json(ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])));
}
