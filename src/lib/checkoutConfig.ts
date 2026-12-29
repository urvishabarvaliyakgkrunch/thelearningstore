// src/lib/checkoutConfig.ts
// Checkout settings from the "TLS Headless" WP plugin (tls-checkout/v1/config), cached. A failed read is never cached (keepLastGood.ts).
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { CHECKOUT_TAG } from "@/lib/cacheTags";
import { WpBusyError, lastGoodOr, orFallback } from "@/lib/keepLastGood";
import { wpFetch } from "@/lib/wpFetch";
import type { CheckoutConfig } from "@/types/checkout";

async function readCheckoutConfig(): Promise<CheckoutConfig> {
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
  } catch (err) {
    throw new WpBusyError(`checkout config (${(err as Error)?.message ?? err})`); // nothing cached: the last good copy stays
  }
}
// Cart / checkout pages (static): WP busy = the page render fails and the last good page stays; null only at build
export const getCheckoutConfig = cache(() => lastGoodOr<CheckoutConfig | null>(readCheckoutConfig(), null, "checkout config"));
// Per-user pages (not cached, e.g. edit address): WP busy = null, the page shows what it can
export const getCheckoutConfigOrNull = cache(() => orFallback<CheckoutConfig | null>(readCheckoutConfig(), null, "checkout config"));
