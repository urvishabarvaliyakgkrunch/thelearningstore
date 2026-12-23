// src/app/api/cart/[[...path]]/route.ts
// Browser -> this route -> WooCommerce Store API. Same-origin for the browser (no CORS), the Cart-Token passes through.
import { NextResponse } from "next/server";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/cart`;
const ALLOWED = new Set(["", "add-item", "update-item", "remove-item", "apply-coupon", "remove-coupon"]);

async function forward(request: Request, ctx: RouteContext<"/api/cart/[[...path]]">, method: "GET" | "POST") {
  const { path = [] } = await ctx.params;
  const sub = path.join("/");
  if (!ALLOWED.has(sub)) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const token = request.headers.get("cart-token");
  const res = await fetch(`${API}${sub ? `/${sub}` : ""}`, {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(token ? { "Cart-Token": token } : {}) },
    body: method === "POST" ? await request.text() : undefined,
  });

  const out = NextResponse.json(await res.json(), { status: res.status });
  const fresh = res.headers.get("cart-token");
  if (fresh) out.headers.set("Cart-Token", fresh);
  out.headers.set("Cache-Control", "no-store");
  return out;
}

export const GET = (r: Request, c: RouteContext<"/api/cart/[[...path]]">) => forward(r, c, "GET");
export const POST = (r: Request, c: RouteContext<"/api/cart/[[...path]]">) => forward(r, c, "POST");
