// src/app/api/cart/[[...path]]/route.ts
// Browser -> this route -> WooCommerce Store API. Same-origin for the browser (no CORS).
// Guest: the Cart-Token passes through. Logged-in customer: NO Cart-Token, only the login token (httpOnly cookie, added here),
// so WooCommerce uses the customer's OWN cart: the very same cart (items, coupons, gift voucher) the WP shop shows.
// A customer's write calls need the Store API nonce: kept in an httpOnly cookie, refreshed when WP refuses it.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/account/session";
import { EMPTY_STORE_CART } from "@/lib/emptyCart";
import { BATCH_URL, batchBody, batchRefused, batchResult } from "@/lib/cartBatch";
import { hideWpUrls } from "@/lib/hideWp";
import { wpServerFetch } from "@/lib/wpClient";
import { hostPaused, noteHostBlock } from "@/lib/wpFetch";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/cart`;
const NONCE_COOKIE = "tls_cart_nonce";
const ALLOWED = new Set(["", "add-item", "batch-add","update-item", "remove-item", "apply-coupon", "remove-coupon", "update-customer", "select-shipping-rate", "extensions", "items"]);
const nonceOf = (res: Response) => res.headers.get("Nonce") ?? res.headers.get("X-WC-Store-API-Nonce");
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BUSY = "The shop is busy right now. Please try again in a moment.";

// The WP host (not WordPress) answers 429 / 503 with an HTML page when it rate-limits our server: the request never reached
// WooCommerce, so asking again is safe even for add-item.
// 429 = the host's IP block (Apache, lasts longer than a few seconds): NO retry into it (every try counted against us and
// kept the block going), all WP calls of this instance pause instead, and while paused the cart does not ask the host at all.
// 503 = busy for a moment: two more tries, 1.2 s and 2.5 s later.
const busyAnswer = () => Response.json({ message: BUSY }, { status: 429 });

async function sendWp(url: string, init: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    if (hostPaused()) return busyAnswer();
    const res = await wpServerFetch(url, init);
    if (res.status === 429) {
      console.warn(`[cart] WP host 429 on ${new URL(url).pathname}: no retry, WP calls of this instance pause`);
      noteHostBlock(res);
      return res;
    }
    if (res.status !== 503 || attempt >= 2) return res;
    console.warn(`[cart] WP host 503 on ${new URL(url).pathname}, retry ${attempt + 1}/2`);
    await wait(attempt ? 2500 : 1200);
  }
}

async function forward(request: Request, ctx: RouteContext<"/api/cart/[[...path]]">, method: "GET" | "POST" | "DELETE") {
  const { path = [] } = await ctx.params;
  const sub = path.join("/");
  // "items" is only for emptying the cart (DELETE); every other path is POST/GET
  if (!ALLOWED.has(sub) || (sub === "items") !== (method === "DELETE")) return NextResponse.json({ message: "Not found" }, { status: 404 });

  try {
    return await relay(request, sub, method);
  } catch (e) {
    // shows in Vercel logs: a timeout / dropped connection to WP (was a silent 504)
    console.warn(`[cart] ${method} /${sub} failed: ${(e as { cause?: { code?: string } })?.cause?.code ?? (e as Error)?.name ?? e}`);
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
    sendWp(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(25_000), headers: { "Content-Type": "application/json", ...identity, ...(nonce ? { Nonce: nonce } : {}) } });

  const write = method !== "GET";
  // A guest with no Cart-Token yet: WooCommerce wants a token (or a nonce) for the first write, so ask for a fresh cart token first
  if (write && !session && !token) {
    const fresh = (await call(API, { method: "GET" })).headers.get("cart-token");
    if (fresh) identity = { "Cart-Token": fresh };
  }
  let nonce = session && write ? jar.get(NONCE_COOKIE)?.value : undefined;
  if (session && write && !nonce) nonce = nonceOf(await call(API, { method: "GET" })) ?? undefined;

  const raw = method === "POST" ? await request.text() : undefined;
  // batch-add: several items in ONE Store API call (lib/cartBatch.ts); every other path goes to WooCommerce as it is
  const batch = sub === "batch-add";
  const url = batch ? BATCH_URL : `${API}${sub ? `/${sub}` : ""}`;
  const bodyFor = (n?: string) => (batch ? batchBody(raw, { ...identity, ...(n ? { Nonce: n } : {}) }) : raw);
  let res = await call(url, { method, body: bodyFor(nonce) }, nonce);
  if (session && write && (res.status === 401 || res.status === 403 || (batch && (await batchRefused(res))))) { // nonce of another login or expired: ask again once
    const fresh = nonceOf(await call(API, { method: "GET" }));
    if (fresh) {
      nonce = fresh;
      res = await call(url, { method, body: bodyFor(nonce) }, nonce);
    }
  }
  if (batch) res = await batchResult(res);

  // DELETE /cart/items answers the (empty) list of items; the page wants the whole cart
  // the WP address (images, links) never goes to the browser
  const final = method === "DELETE" ? await call(API, { method: "GET" }) : res;
  const text = await final.text();
  let data: unknown;
  try {
    data = JSON.parse(hideWpUrls(text));
  } catch {
    // not JSON = the host's own error page (rate limit, firewall), never a WooCommerce answer: say so instead of crashing into a 504
    console.warn(`[cart] WP answered ${final.status} ${final.headers.get("content-type") ?? ""} (not JSON) on ${method} /${sub}`);
    return NextResponse.json({ message: BUSY }, { status: final.status >= 400 ? final.status : 502, headers: { "Cache-Control": "no-store" } });
  }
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
