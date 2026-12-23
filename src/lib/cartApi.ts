// src/lib/cartApi.ts
// Browser-side cart calls. The cart lives in WordPress (Store API); we keep only its Cart-Token (no cookies needed).
import { decode } from "@/lib/html";
import type { Cart } from "@/types/cart";

// Same-origin proxy (src/app/api/cart), so WordPress needs no CORS setup
const API = "/api/cart";
const TOKEN_KEY = "tls_cart_token";

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed in mapCart

export const emptyCart: Cart = { items: [], count: 0, coupons: [], subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0, needsShipping: false };

const pathOf = (u: string) => {
  try {
    return new URL(u).pathname;
  } catch {
    return u;
  }
};

function mapCart(c: Raw): Cart {
  const t = c.totals ?? {};
  return {
    items: (c.items ?? []).map((i: Raw) => ({
      key: i.key,
      id: i.id,
      name: decode(i.name),
      path: pathOf(i.permalink),
      sku: i.sku || "",
      image: i.images?.[0]?.thumbnail ?? null,
      quantity: i.quantity,
      min: i.quantity_limits?.minimum ?? 1,
      max: i.quantity_limits?.maximum ?? 9999,
      price: Number(i.prices?.price ?? 0),
      lineTotal: Number(i.totals?.line_total ?? 0) + Number(i.totals?.line_total_tax ?? 0),
    })),
    count: c.items_count ?? 0,
    coupons: (c.coupons ?? []).map((k: Raw) => ({ code: k.code, discount: Number(k.totals?.total_discount ?? 0) })),
    subtotal: Number(t.total_items ?? 0) + Number(t.total_items_tax ?? 0),
    discount: Number(t.total_discount ?? 0),
    shipping: Number(t.total_shipping ?? 0) + Number(t.total_shipping_tax ?? 0),
    tax: Number(t.total_tax ?? 0),
    total: Number(t.total_price ?? 0),
    needsShipping: !!c.needs_shipping,
  };
}

async function call(path: string, method = "GET", body?: object): Promise<Cart> {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { "Cart-Token": token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const fresh = res.headers.get("Cart-Token");
  if (fresh) localStorage.setItem(TOKEN_KEY, fresh);
  const json: Raw = await res.json();
  if (!res.ok) throw new Error(decode(String(json.message ?? "Cart error")));
  return mapCart(json);
}

export const fetchCart = () => call("");
export const addItem = (id: number, quantity = 1) => call("/add-item", "POST", { id, quantity });
export const updateItem = (key: string, quantity: number) => call("/update-item", "POST", { key, quantity });
export const removeItem = (key: string) => call("/remove-item", "POST", { key });
export const applyCoupon = (code: string) => call("/apply-coupon", "POST", { code });
export const removeCoupon = (code: string) => call("/remove-coupon", "POST", { code });
