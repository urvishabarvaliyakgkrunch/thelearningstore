// src/lib/shopGuard.ts
// Filter / page URLs that only bots make must not each cost a WP call (every new combination = a new cache entry = a call):
//  - brand / subcat / product_cat slugs that do not exist are dropped (the site-wide part already lists them all)
//  - prices are brought inside the scope's own price range (the plain view's entry): any max above the dearest product = no max,
//    any min below the cheapest = no min, so ?max_price=99999 and ?max_price=88888 are the same entry as no price at all
//  - a page past the last one is a 404 without asking WP (page 1 of the same filter says how many pages there are)
// Only cached reads are used here (the plain view / page 1 are normally cached already: the visitor came from there).
import { cacheLife } from "next/cache";
import type { Category } from "@/types/shop";
import type { BrandTerm } from "@/lib/wc";
import { getShopDataOrThrow, getShopGlobalOrThrow, type ShopDataInput } from "@/lib/wpShopView";

type Site = { cats: Category[]; brandTerms: BrandTerm[] };
const MAX_VAT = 1.23; // highest Irish VAT rate: collection-data answers ex-VAT prices

const keepKnown = (list: string, known: Set<string>) => list.split(",").filter((s) => s && known.has(s)).join(",");

// plainOrderby = the default sort of this view ("date" on /new-products/, else "") so the plain entry is the page's own one
export async function guardShopInput(q: ShopDataInput, site: Site, plainOrderby: string): Promise<ShopDataInput | "past-end"> {
  const catSlugs = new Set(site.cats.map((c) => c.slug));
  const brandSlugs = new Set(site.brandTerms.map((b) => b.slug));
  let out: ShopDataInput = {
    ...q,
    brand: q.brand ? keepKnown(q.brand, brandSlugs) : "",
    subcat: q.subcat ? keepKnown(q.subcat, catSlugs) : "",
    productCat: q.productCat && catSlugs.has(q.productCat) ? q.productCat : "",
  };

  if (out.minPrice || out.maxPrice) {
    const plain = await getShopDataOrThrow({ ...out, page: 1, perPage: 50, brand: "", subcat: "", minPrice: 0, maxPrice: 0, inStock: false, orderby: plainOrderby });
    const range = plain === "missing" ? undefined : plain.collection.range;
    if (range !== undefined) {
      if (!range) out = { ...out, minPrice: 0, maxPrice: 0 }; // no product in this scope: a price changes nothing
      else {
        const low = Math.floor(range.min / 100); // no product is cheaper (incl. VAT) than its ex-VAT price
        const high = Math.ceil((range.max / 100) * MAX_VAT); // no product is dearer than this
        const min = out.minPrice <= low ? 0 : Math.min(out.minPrice, high + 1); // above every product: one "nothing" entry
        const max = out.maxPrice >= high ? 0 : out.maxPrice ? Math.max(out.maxPrice, Math.max(1, low - 1)) : 0;
        out = { ...out, minPrice: min, maxPrice: max };
      }
    }
  }

  if (out.page > 1) {
    const first = await getShopDataOrThrow({ ...out, page: 1 });
    if (first !== "missing" && out.page > first.result.totalPages) return "past-end";
  }
  return out;
}

// The site-wide part (one cached read) + the guard. Old plugin without the site-wide part: the input as asked.
// THROWS when WP is busy: only for "use cache" functions (ShopView).
export async function guardedShopInput(q: ShopDataInput, newest: boolean): Promise<ShopDataInput | "past-end"> {
  const site = await getShopGlobalOrThrow();
  return site === "missing" ? q : guardShopInput(q, site, newest ? "date" : "");
}

// The answer for a page past the last one (404), kept like any other "no such page"
export function pastEnd(): { missing: true } {
  cacheLife("hours");
  return { missing: true };
}
