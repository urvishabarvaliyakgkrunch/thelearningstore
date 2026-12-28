// src/lib/cartApi.ts
// Browser-side cart calls. The cart lives in WordPress (Store API); we keep only its Cart-Token (no cookies needed).
import { decode } from "@/lib/html";
import type { Cart, StoreAddressInput } from "@/types/cart";

// Same-origin proxy (src/app/api/cart), so WordPress needs no CORS setup
const API = "/api/cart";
const TOKEN_KEY = "tls_cart_token";

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed in mapCart

export const emptyCart: Cart = { items: [], count: 0, coupons: [], voucher: null, subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0, needsShipping: false, shippingRates: [], shippingPackage: 0, taxLabel: "VAT", shipTo: { country: "", state: "", postcode: "", city: "" } };

const pathOf = (u: string) => {
  try {
    return new URL(u).pathname;
  } catch {
    return u;
  }
};

// Plugin sends euros as text; cart numbers here are minor units (cents)
const cents = (v: unknown) => Math.round(Number(v ?? 0) * 100);
function mapVoucher(v: Raw | undefined): Cart["voucher"] {
  return v?.code ? { code: v.code, amount: cents(v.amount), value: cents(v.value), freeShipping: !!v.free_shipping } : null;
}

// "VAT (23%)" from the first tax line (Store API: totals.tax_lines[].name + rate)
function taxLabel(t: Raw | undefined): string {
  const line = t?.tax_lines?.[0];
  if (!line) return "VAT";
  const rate = String(line.rate ?? "").replace(/%$/, "").replace(/\.0+$/, "");
  return `${decode(String(line.name ?? "VAT"))}${rate ? ` (${rate}%)` : ""}`;
}

function mapCart(c: Raw): Cart {
  const t = c.totals ?? {};
  return {
    items: (c.items ?? []).map((i: Raw) => ({
      key: i.key,
      id: i.id,
      name: decode(i.name),
      path: pathOf(i.permalink),
      sku: decode(i.sku || ""),
      image: i.images?.[0]?.thumbnail ?? null,
      quantity: i.quantity,
      min: i.quantity_limits?.minimum ?? 1,
      max: i.quantity_limits?.maximum ?? 9999,
      price: Number(i.prices?.price ?? 0),
      lineTotal: Number(i.totals?.line_total ?? 0) + Number(i.totals?.line_total_tax ?? 0),
      lineSubtotal: Number(i.totals?.line_subtotal ?? 0) + Number(i.totals?.line_subtotal_tax ?? 0),
      variation: (i.variation ?? []).map((v: Raw) => ({ attribute: String(v.attribute ?? ""), value: String(v.value ?? "") })),
    })),
    count: c.items_count ?? 0,
    coupons: (c.coupons ?? []).map((k: Raw) => ({ code: k.code, discount: Number(k.totals?.total_discount ?? 0) + Number(k.totals?.total_discount_tax ?? 0) })),
    voucher: mapVoucher(c.extensions?.["tls-gv"]),
    subtotal: Number(t.total_items ?? 0) + Number(t.total_items_tax ?? 0),
    discount: Number(t.total_discount ?? 0),
    shipping: Number(t.total_shipping ?? 0) + Number(t.total_shipping_tax ?? 0),
    tax: Number(t.total_tax ?? 0),
    total: Number(t.total_price ?? 0),
    needsShipping: !!c.needs_shipping,
    shippingPackage: c.shipping_rates?.[0]?.package_id ?? 0,
    taxLabel: taxLabel(c.totals),
    shipTo: {
      country: String(c.shipping_address?.country ?? ""),
      state: String(c.shipping_address?.state ?? ""),
      postcode: String(c.shipping_address?.postcode ?? ""),
      city: String(c.shipping_address?.city ?? ""),
    },
    shippingRates: (c.shipping_rates?.[0]?.shipping_rates ?? []).map((r: Raw) => ({ id: r.rate_id, name: decode(r.name), price: Number(r.price ?? 0) + Number(r.taxes ?? 0), selected: !!r.selected })),
  };
}

async function call(path: string, method: "GET" | "POST" | "DELETE" = "GET", body?: object): Promise<Cart> {
  const token = localStorage.getItem(TOKEN_KEY);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30_000); // never wait for ever on a slow WordPress
  const res = await fetch(`${API}${path}`, {
    signal: ctl.signal,
    method,
    headers: { "Content-Type": "application/json", ...(token ? { "Cart-Token": token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  clearTimeout(timer);
  const fresh = res.headers.get("Cart-Token");
  if (fresh) localStorage.setItem(TOKEN_KEY, fresh);
  const json: Raw = await res.json().catch(() => ({ message: "The shop did not answer correctly. Please try again." }));
  if (!res.ok) throw new Error(decode(String(json.message ?? "Cart error")));
  return mapCart(json);
}

// A visitor with no cart token and no login has an empty cart: no call (no server run) on every page view
export const fetchCart = () => (!localStorage.getItem(TOKEN_KEY) && !document.cookie.split("; ").includes("tls_logged_in=1") ? Promise.resolve(emptyCart) : call(""));
export const addItem = (id: number, quantity = 1, variation?: { attribute: string; value: string }[]) =>
  call("/add-item", "POST", { id, quantity, ...(variation?.length ? { variation } : {}) });
// Several variations one after the other (Store API adds one item per call); the last answer is the full cart
export const addItems = async (picks: { id: number; quantity: number; variation: { attribute: string; value: string }[] }[]) => {
  let cart = emptyCart;
  for (const p of picks) cart = await addItem(p.id, p.quantity, p.variation);
  return cart;
};
export const updateItem = (key: string, quantity: number) => call("/update-item", "POST", { key, quantity });
export const removeItem = (key: string) => call("/remove-item", "POST", { key });
export const applyCoupon = (code: string) => call("/apply-coupon", "POST", { code });
export const removeCoupon = (code: string) => call("/remove-coupon", "POST", { code });
// Gift voucher: WP plugin TLS Headless (voucher-routes.php) listens on the Store API cart extension "tls-gv"
const voucher = (data: object) => call("/extensions", "POST", { namespace: "tls-gv", data });
export const applyVoucher = (code: string) => voucher({ action: "apply", code });
export const removeVoucher = () => voucher({ action: "remove" });
export const clearCart = () => call("/items", "DELETE");
// Address of the order: WooCommerce answers with the shipping rates (and tax) for that place
export const updateCustomer = (billing: StoreAddressInput | null, shipping: StoreAddressInput) => call("/update-customer", "POST", { ...(billing ? { billing_address: billing } : {}), shipping_address: shipping });
export const getCartToken = () => localStorage.getItem(TOKEN_KEY);
export const clearCartToken = () => localStorage.removeItem(TOKEN_KEY);
export const selectShippingRate = (rateId: string, packageId: number) => call("/select-shipping-rate", "POST", { rate_id: rateId, package_id: packageId });
