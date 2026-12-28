// src/app/robots.ts
// robots.txt: cart, checkout, account, lists, search, API and filtered shop views (same products as the plain URL) are not crawled.
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";
import { SHOP_QUERY_KEYS } from "@/lib/shopQuery";

export default function robots(): MetadataRoute.Robots {
  const filters = SHOP_QUERY_KEYS.filter((k) => k !== "s").flatMap((k) => [`/*?${k}=`, `/*&${k}=`]);
  return {
    rules: [{
      userAgent: "*",
      allow: "/",
      disallow: ["/cart/", "/checkout/", "/my-account/", "/wishlist/", "/compare-products/", "/search/", "/api/", ...filters],
    }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
