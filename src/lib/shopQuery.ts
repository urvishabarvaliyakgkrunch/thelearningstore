// src/lib/shopQuery.ts
// One spelling per filter view, so the same filter always hits the same cache entry (and never makes a new WP call):
// ?brand=b,a = ?brand=a,b, ?per_page=50 = no per_page, unknown values are dropped instead of becoming their own entry.
import { listParam } from "@/lib/filterUrl";

// Only these params change the view: anything else (utm_, fbclid ...) must not make a new cache entry.
// MUST match SHOP_FILTER_KEYS in next.config.ts.
export const SHOP_QUERY_KEYS = ["s", "orderby", "per_page", "min_price", "max_price", "stock", "brand", "subcat", "product_cat", "type_aws"];

const ORDERBY = ["menu_order", "popularity", "date", "title", "title-desc", "price", "price-desc", "rating", "rating-asc", "model", "model-desc"];
const PER_PAGE = ["25", "75", "100"]; // 50 is the default: left out
// WP slugs: lower case; a non-English slug arrives decoded (é), so only commas, spaces and HTML characters are refused
const okSlug = (x: string) => /^[^\s,<>"']{1,100}$/u.test(x);
const slugList = (v: string) => listParam(v).map((x) => x.toLowerCase()).filter(okSlug).sort().join(",");
// price: whole euros cut off, the same rule as the WP plugin ((int) in shop-view): 19.5 and 19 give the same products = one cache entry
const price = (v: string) => (/^\d{1,6}(\.\d+)?$/.test(v) && Math.trunc(Number(v)) > 0 ? String(Math.trunc(Number(v))) : "");

type Query = { [key: string]: string | string[] | undefined };

// newest = /new-products/ (its default sort is newness, so an explicit "Default" sort is a different view there)
export function normalizeShopQuery(q: Query, newest = false): Record<string, string> {
  const raw: Record<string, string> = {};
  for (const k of SHOP_QUERY_KEYS) {
    const v = q[k];
    const value = Array.isArray(v) ? v.join(",") : v;
    if (typeof value === "string" && value) raw[k] = value.slice(0, 500);
  }
  const sp: Record<string, string> = {};
  if (raw.s !== undefined) sp.s = raw.s;
  if (raw.orderby && ORDERBY.includes(raw.orderby) && !(raw.orderby === "menu_order" && !newest)) sp.orderby = raw.orderby;
  if (raw.per_page && PER_PAGE.includes(raw.per_page)) sp.per_page = raw.per_page;
  const min = price(raw.min_price ?? "");
  const max = price(raw.max_price ?? "");
  if (min) sp.min_price = min;
  if (max) sp.max_price = max;
  if (raw.stock === "1") sp.stock = "1";
  for (const k of ["brand", "subcat"] as const) {
    const list = raw[k] ? slugList(raw[k]) : "";
    if (list) sp[k] = list;
  }
  if (raw.product_cat && okSlug(raw.product_cat.toLowerCase())) sp.product_cat = raw.product_cat.toLowerCase();
  // header (AWS) search, like WP ?type_aws=true: other products and order than the results-page box (WP title-only search)
  if (raw.type_aws === "true" && sp.s !== undefined) sp.type_aws = "true";
  return sp;
}
