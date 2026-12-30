// src/lib/cartBatch.ts
// Server side of /api/cart/batch-add: several cart items in ONE call to WooCommerce (Store API /batch), instead of one
// add-item call per item (variation table "Add to cart", guest items merged into the customer cart at login).
// Each item stays its own add-item inside WooCommerce, so stock / limits are checked per item exactly as before.
// Answer to the browser = the cart after the last item that went in, plus tls_errors (messages of the items that were refused).
const STORE = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1`;
export const BATCH_URL = `${STORE}/batch`;
const MAX_ITEMS = 25; // WooCommerce answers 400 to a batch of more than 25 requests

type Item = { id: number; quantity: number; variation?: { attribute: string; value: string }[] };
type Sub = { status: number; body?: unknown; headers?: Record<string, string> };

// Browser body {items:[...]} -> Store API batch body. Identity (Cart-Token / X-TLS-Token / Nonce) goes on EVERY request:
// WooCommerce checks the cart token / nonce per request, not on the outer batch call.
export function batchBody(raw: string | undefined, headers: Record<string, string>): string {
  let items: Item[] = [];
  try {
    const parsed = JSON.parse(raw ?? "{}") as { items?: unknown };
    items = Array.isArray(parsed.items) ? (parsed.items as Item[]) : [];
  } catch {
    items = [];
  }
  const requests = items.slice(0, MAX_ITEMS)
    .filter((i) => Number.isInteger(i?.id) && i.id > 0)
    .map((i) => ({
      method: "POST",
      path: "/wc/store/v1/cart/add-item",
      headers,
      body: { id: i.id, quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)), ...(Array.isArray(i.variation) && i.variation.length ? { variation: i.variation } : {}) },
    }));
  return JSON.stringify({ requests });
}

async function subs(res: Response): Promise<Sub[] | null> {
  try {
    const d = (await res.clone().json()) as { responses?: Sub[] };
    return Array.isArray(d.responses) ? d.responses : null;
  } catch {
    return null; // not JSON: the host's own error page (429 / firewall), handled like any other answer
  }
}

// Every request refused with 401 / 403 = the nonce of a customer login was wrong or old (the caller asks for a new one once)
export async function batchRefused(res: Response): Promise<boolean> {
  const list = await subs(res);
  return !!list?.length && list.every((s) => s.status === 401 || s.status === 403);
}

// Batch answer (207 + one answer per item) -> ONE answer like add-item: the last good cart (status 200, + tls_errors),
// or, when every item was refused, the first refusal (its status and message). Cart-Token / Nonce headers come along.
export async function batchResult(res: Response): Promise<Response> {
  const list = await subs(res);
  if (!list) return res;
  const good = list.filter((s) => s.status < 300);
  const bad = list.filter((s) => s.status >= 300);
  const pick = good[good.length - 1] ?? bad[0];
  if (!pick) return Response.json({ message: "Nothing was added." }, { status: 400 });
  const errors = bad.map((s) => String((s.body as { message?: unknown } | undefined)?.message ?? "This item could not be added."));
  const headers = new Headers({ "Content-Type": "application/json" });
  for (const [k, v] of Object.entries(pick.headers ?? {})) if (/^(nonce|x-wc-store-api-nonce|cart-token)$/i.test(k)) headers.set(k, String(v));
  const token = res.headers.get("cart-token");
  if (token && !headers.has("cart-token")) headers.set("Cart-Token", token);
  const body = good.length ? { ...(pick.body as object), tls_errors: errors } : pick.body;
  return new Response(JSON.stringify(body), { status: good.length ? 200 : pick.status, headers });
}
