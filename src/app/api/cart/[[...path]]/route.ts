// src/app/api/cart/[[...path]]/route.ts
// Browser -> this route -> WooCommerce Store API. Same-origin for the browser (no CORS).
// Guest: the Cart-Token passes through. Logged-in customer: NO Cart-Token, only the login token (httpOnly cookie, added here),
// so WooCommerce uses the customer's OWN cart: the very same cart (items, coupons, gift voucher) the WP shop shows.
// A customer's write calls need the Store API nonce: kept in an httpOnly cookie, refreshed when WP refuses it.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/account/session";
import { EMPTY_STORE_CART } from "@/lib/emptyCart";
import { hideWpUrls } from "@/lib/hideWp";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/cart`;
const NONCE_COOKIE = "tls_cart_nonce";
const ALLOWED = new Set(["", "add-item", "update-item", "remove-item", "apply-coupon", "remove-coupon", "update-customer", "select-shipping-rate", "extensions", "items"]);
const nonceOf = (res: Response) => res.headers.get("Nonce") ?? res.headers.get("X-WC-Store-API-Nonce");

async function forward(request: Request, ctx: RouteContext<"/api/cart/[[...path]]">, method: "GET" | "POST" | "DELETE") {
  const { path = [] } = await ctx.params;
  const sub = path.join("/");
  // "items" is only for emptying the cart (DELETE); every other path is POST/GET
  if (!ALLOWED.has(sub) || (sub === "items") !== (method === "DELETE")) return NextResponse.json({ message: "Not found" }, { status: 404 });

  try {
    return await relay(request, sub, method);
  } catch {
    return NextResponse.json({ message: "The shop is not answering. Please try again in a moment." }, { status: 504, headers: { "Cache-Control": "no-store" } });
  }
}

async function relay(request: Request, sub: string, method: "GET" | "POST" | "DELETE") {
  const jar = await cookies();
  const token = request.headers.get("cart-token");
  const session = jar.get(SESSION_COOKIE)?.value;

  // First visit, nothing added yet: the cart is empty, no need to ask WordPress
  if (method === "GET" && !sub && !session && !token) return NextResponse.json(EMPTY_STORE_CART, { headers: { "Cache-Control": "no-store" } });

  let identity: Record<string, string> = session ? { "X-TLS-Token": session } : token ? { "Cart-Token": token } : {};
  const call = (url: string, init: RequestInit, nonce?: string) =>
    fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(25_000), headers: { "Content-Type": "application/json", ...identity, ...(nonce ? { Nonce: nonce } : {}) } });

  const write = method !== "GET";
  // A guest with no Cart-Token yet: WooCommerce wants a token (or a nonce) for the first write, so ask for a fresh cart token first
  if (write && !session && !token) {
    const fresh = (await call(API, { method: "GET" })).headers.get("cart-token");
    if (fresh) identity = { "Cart-Token": fresh };
  }
  let nonce = session && write ? jar.get(NONCE_COOKIE)?.value : undefined;
  if (session && write && !nonce) nonce = nonceOf(await call(API, { method: "GET" })) ?? undefined;

  const body = method === "POST" ? await request.text() : undefined;
  const url = `${API}${sub ? `/${sub}` : ""}`;
  let res = await call(url, { method, body }, nonce);
  if (session && write && (res.status === 401 || res.status === 403)) { // nonce of another login or expired: ask again once
    const fresh = nonceOf(await call(API, { method: "GET" }));
    if (fresh) {
      nonce = fresh;
      res = await call(url, { method, body }, nonce);
    }
  }

  // DELETE /cart/items answers the (empty) list of items; the page wants the whole cart
  // the WP address (images, links) never goes to the browser
  const data: unknown = JSON.parse(hideWpUrls(await (method === "DELETE" ? await call(API, { method: "GET" }) : res).text()));
  const out = NextResponse.json(data, { status: res.status });
  const freshToken = res.headers.get("cart-token");
  if (freshToken && !session) out.headers.set("Cart-Token", freshToken);
  const newNonce = nonceOf(res) ?? nonce;
  if (session && newNonce) out.cookies.set(NONCE_COOKIE, newNonce, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 10 });
  out.headers.set("Cache-Control", "no-store");
  return out;
}

export const GET = (r: Request, c: RouteContext<"/api/cart/[[...path]]">) => forward(r, c, "GET");
export const POST = (r: Request, c: RouteContext<"/api/cart/[[...path]]">) => forward(r, c, "POST");
export const DELETE = (r: Request, c: RouteContext<"/api/cart/[[...path]]">) => forward(r, c, "DELETE");
