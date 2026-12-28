// src/app/api/checkout/route.ts
// Places the order: WooCommerce (Store API) owns prices, stock, tax and the order. We only forward the cart + addresses.
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/account/session";
import { plainText } from "@/lib/html";
import type { PlaceOrderReply } from "@/types/checkout";
import { withClientUa } from "@/lib/wpClient";

const URL_CHECKOUT = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1/checkout`;
const reply = (status: number, body: PlaceOrderReply) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Store API field errors look like billing_address.postcode -> our field names (billing_postcode)
function fieldErrors(data: { data?: { params?: Record<string, string> } }): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, text] of Object.entries(data.data?.params ?? {})) {
    const prefix = key.startsWith("billing") ? "billing" : key.startsWith("shipping") ? "shipping" : "";
    const field = /postcode|state|email|phone/.exec(String(text).toLowerCase())?.[0];
    if (prefix && field) out[`${prefix}_${field}`] = plainText(String(text));
  }
  return out;
}

// Per-instance brake against double submits / bots (WooCommerce has its own rules too)
const recent = new Map<string, number>();

const URL_CART = URL_CHECKOUT.replace(/checkout$/, "cart");
const NONCE_COOKIE = "tls_cart_nonce"; // same cookie as api/cart
const nonceOf = (res: Response) => res.headers.get("Nonce") ?? res.headers.get("X-WC-Store-API-Nonce");

export async function POST(request: NextRequest) {
  const jar = await cookies();
  const session = jar.get(SESSION_COOKIE)?.value;
  // Guest: the Cart-Token. Logged-in customer: NO Cart-Token (their own WooCommerce cart, see api/cart), login token + nonce instead
  const token = session ? "" : request.headers.get("cart-token");
  if (!session && !token) return reply(400, { message: "Your cart has expired. Please reload the page." });
  const who = session ?? token ?? "";
  const last = recent.get(who) ?? 0;
  if (Date.now() - last < 4000) return reply(429, { message: "Your order is already being placed. Please wait." });
  recent.set(who, Date.now());

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.payment_method !== "string") return reply(400, { message: "The order could not be read. Please reload the page." });
  const payload = JSON.stringify({
    billing_address: body.billing_address,
    shipping_address: body.shipping_address,
    customer_note: String(body.customer_note ?? "").slice(0, 1000),
    payment_method: body.payment_method,
    payment_data: [],
  });
  const sendOnce = (nonce?: string) =>
    fetch(URL_CHECKOUT, {
      method: "POST",
      cache: "no-store",
      headers: withClientUa({ "Content-Type": "application/json", ...(session ? { "X-TLS-Token": session } : { "Cart-Token": token ?? "" }), ...(nonce ? { Nonce: nonce } : {}) }),
      body: payload,
    }).catch(() => null);
  // The WP HOST (not WooCommerce) answers 429 / 503 when it rate-limits our server: the order never reached WP, so one more try is safe
  const send = async (nonce?: string) => {
    const first = await sendOnce(nonce);
    if (!first || ![429, 503].includes(first.status)) return first;
    console.warn(`[checkout] WP host ${first.status}, one retry`);
    await new Promise((r) => setTimeout(r, 2000));
    return sendOnce(nonce);
  };
  const freshNonce = async () => nonceOf(await fetch(URL_CART, { cache: "no-store", headers: withClientUa({ "X-TLS-Token": session ?? "" }) }).catch(() => new Response(null))) ?? undefined;
  let res: Response | null;
  if (session) {
    res = await send(jar.get(NONCE_COOKIE)?.value ?? (await freshNonce()));
    if (res && (res.status === 401 || res.status === 403)) res = await send(await freshNonce()); // nonce of another login / expired
  } else {
    res = await send();
  }
  if (!res) return reply(502, { message: "Could not reach the shop. Please try again." });

  const data = (await res.json().catch(() => null)) as {
    message?: string; data?: { params?: Record<string, string> }; order_id?: number; order_key?: string;
    payment_result?: { payment_status?: string; redirect_url?: string; payment_details?: { key: string; value: string }[] };
  } | null;
  if (!res.ok || !data) {
    recent.delete(who);
    return reply(res.status >= 400 ? res.status : 500, { message: plainText(data?.message ?? "Your order could not be placed. Please try again."), errors: data ? fieldErrors(data) : undefined });
  }
  const result = data.payment_result;
  if (result?.payment_status !== "success" || !result.redirect_url) {
    recent.delete(who);
    const why = result?.payment_details?.find((d) => ["errorMessage", "message"].includes(d.key))?.value;
    return reply(402, { message: why ? plainText(why) : "The payment did not go through. Your cart is saved, please try again." });
  }
  return reply(200, { redirect: result.redirect_url });
}
