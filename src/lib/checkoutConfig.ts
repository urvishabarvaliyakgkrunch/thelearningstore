// src/lib/checkoutConfig.ts
// Checkout settings from the "TLS Headless" WP plugin (tls-checkout/v1/config), cached. Null = cannot be read right now.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { CHECKOUT_TAG } from "@/lib/cacheTags";
import { wpFetch } from "@/lib/wpFetch";
import type { CheckoutConfig } from "@/types/checkout";

async function readCheckoutConfig(): Promise<CheckoutConfig | null> {
  "use cache: remote";
  cacheTag(CHECKOUT_TAG);
  try {
    const res = await wpFetch(`${process.env.WP_URL}/wp-json/tls-checkout/v1/config`, { deadlineMs: 40_000, timeoutMs: 20_000 });
    const data = (await res.json()) as CheckoutConfig;
    // Logos uploaded in WP can carry the shop's own address: point them at the WP host
    if (!res.ok || !Array.isArray(data.methods) || !Array.isArray(data.countries)) throw new Error("bad checkout config");
    cacheLife("weeks");
    // The checkout country list = every country WooCommerce ships to (all_countries, like the cart page and the WP checkout),
    // not only the countries named in the shipping zones (Ireland + UK). An old plugin without all_countries keeps the zone list.
    // (one list only, so the client components do not get it twice)
    if (Array.isArray(data.all_countries) && data.all_countries.length) {
      const { all_countries, ...rest } = data;
      return { ...rest, countries: all_countries };
    }
    return data;
  } catch {
    cacheLife("failed"); // never keep a failed read for long
    return null;
  }
}
export const getCheckoutConfig = cache(readCheckoutConfig); // one lookup per request
