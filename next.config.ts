// next.config.ts
import path from "node:path";
import type { NextConfig } from "next";

// Image hosts: the WordPress host from WP_URL + any extra hosts (comma list) in IMAGE_HOSTS
const hosts = [
  new URL(process.env.WP_URL || "http://localhost").hostname,
  ...(process.env.IMAGE_HOSTS ?? "")
    .split(",")
    // Accept "http://host/" as well as "host" so a copy-paste mistake cannot break the build
    .map((host) => host.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    .filter(Boolean),
];

// Query keys that change the shop / category view. MUST match SHOP_QUERY_KEYS in src/lib/shopQuery.ts.
const SHOP_FILTER_KEYS = ["s", "orderby", "per_page", "min_price", "max_price", "stock", "brand", "subcat", "product_cat", "type_aws"];

const nextConfig: NextConfig = {
  // A package-lock.json also exists in F:\Wamp64\www (outside this repo): pin the root to this project
  // Tailwind v4 runs as a Turbopack CSS loader (globals.css imports it)
  turbopack: { root: path.resolve(process.cwd()), rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } } },
  // Same URLs as WordPress (/slug/)
  trailingSlash: true,
  cacheComponents: true,
  cacheLife: {
    // For a FAILED WordPress read (cacheLife("failed") in src/lib): retried after a minute.
    // Do NOT use cacheLife("seconds") for failures: an entry that expires in under 5 minutes is
    // "short-lived" and Next then leaves that part out of the static page, so one WP hiccup at build
    // time makes the whole page dynamic (a function call per visit).
    // expire is 1 day, NOT 300 s: with 300 s a page that had one failed part (e.g. related products during a host 429) EXPIRED
    // every 5 minutes, and the next visitor waited for a blocking rebuild (seen: 19 s on a "second" visit). Now after 60 s the
    // next visit still gets the old copy at once and the rebuild runs in the background.
    failed: { stale: 60, revalidate: 60, expire: 86_400 },
    // User decision (2026-12-29): the cache is cleared ONLY by hand (/api/revalidate/?tag=..&mode=max), never by a WP save and
    // never by time. The built-in "days" (pages, products, shop data: was refresh once a day) and "weeks" (layout, menus) are
    // overridden here, NOT in src/lib: changing those files would make the remote WP data cache cold after the deploy (= 429s).
    // No time refresh = no daily WP call per page = far fewer host 429s and ISR writes. Stock / price on a page change only after
    // a manual clear (cart + checkout are always live). To get the daily refresh back: delete these two lines.
    days: { stale: 300, revalidate: 31_536_000, expire: 31_622_400 },
    weeks: { stale: 300, revalidate: 31_536_000, expire: 31_622_400 },
  },
  partialPrefetching: true,
  images: {
    // Emergency switch: IMAGES_UNOPTIMIZED=1 (+ redeploy) when the image optimization limit is used up
    unoptimized: process.env.IMAGES_UNOPTIMIZED === "1",
    remotePatterns: hosts.flatMap((hostname) => [
      { protocol: "http" as const, hostname },
      { protocol: "https" as const, hostname },
    ]),
    // WebP only: AVIF smoothed fine detail (text, pencils) and looked blurry next to the WP site
    formats: ["image/webp"],
    // Only one quality: every image (no quality prop) is served at 90. 75 looked blurry next to WP, which sends the original file.
    qualities: [90],
    // Local WP host can resolve to a LAN IP, which the optimizer blocks by default
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    // Optimized images are kept 1 year (default is 4 hours; was 31 days). WP gives a new upload a new file name, so an image is
    // transformed (billed) once per width when it is first shown, and again only after a year. Redeploys keep this cache.
    minimumCacheTTL: 31536000,
    // Every width a browser asks for is one billed "image transformation" on Vercel (even when the file is smaller than that
    // width), so a short list = fewer variants per image: desktop 1x and 2x cards share 640, phones share 1080.
    // Was [640, 720, 1080, 1320, 1920] + [128, 160, 256, 512].
    deviceSizes: [640, 1080, 1320, 1920],
    imageSizes: [128, 256],
  },
  // WP images and uploads are read through our own /media/ path: the browser never sees the WordPress address
  async rewrites() {
    const wp = process.env.WP_URL?.replace(/\/$/, "");
    // A shop / category URL WITHOUT a filter is the same for every visitor: show the static copy (src/app/shop-static,
    // src/app/product-category-static), which the CDN serves with no function call. The address stays the same.
    // Any filter key (same list as SHOP_QUERY_KEYS in lib/shopQuery.ts) keeps the per-request page. Other keys (utm_, fbclid)
    // do not change the view, so they still get the static copy. This is a config rewrite: no proxy run is billed for it.
    const noFilter = SHOP_FILTER_KEYS.map((key) => ({ type: "query" as const, key }));
    return {
      beforeFiles: [
        // browsers and bots ask /favicon.ico on their own: the same file as the <link> icon, not a 404 page
        { source: "/favicon.ico", destination: "/images/favicon.png" },
        { source: "/shop", missing: noFilter, destination: "/shop-static" },
        { source: "/shop/page/:n(\\d+)", missing: noFilter, destination: "/shop-static/page/:n" },
        { source: "/product-category/:path+", missing: noFilter, destination: "/product-category-static/:path+" },
        { source: "/new-products", missing: noFilter, destination: "/new-products-static" },
        { source: "/new-products/page/:n(\\d+)", missing: noFilter, destination: "/new-products-static/page/:n" },
        { source: "/product-tag/:path+", missing: noFilter, destination: "/product-tag-static/:path+" },
        { source: "/color/:path+", missing: noFilter, destination: "/color-static/:path+" },
        { source: "/brand/:slug", missing: noFilter, destination: "/brand-static/:slug" },
        { source: "/brand/:slug/page/:n(\\d+)", missing: noFilter, destination: "/brand-static/:slug/page/:n" },
      ],
      afterFiles: wp ? [{ source: "/media/:path*", destination: `${wp}/wp-content/:path*` }] : [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // Old WordPress search URL (/?s=word&post_type=product) -> our results page
      { source: "/", has: [{ type: "query", key: "s", value: "(?<s>.*)" }], destination: "/search/?s=:s", permanent: false },
      // WP's default privacy page address (old links, the WP newsletter text): our page is /privacy/
      { source: "/privacy-policy", destination: "/privacy/", permanent: true },
      // The static copies are internal: opened directly they go to the real URL (never indexed as their own page)
      { source: "/shop-static", destination: "/shop/", permanent: false },
      { source: "/shop-static/:path*", destination: "/shop/:path*", permanent: false },
      { source: "/product-category-static/:path*", destination: "/product-category/:path*", permanent: false },
      { source: "/brand-static/:path*", destination: "/brand/:path*", permanent: false },
      { source: "/new-products-static", destination: "/new-products/", permanent: false },
      { source: "/new-products-static/:path*", destination: "/new-products/:path*", permanent: false },
      { source: "/product-tag-static/:path*", destination: "/product-tag/:path*", permanent: false },
      { source: "/color-static/:path*", destination: "/color/:path*", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Files from WP: an upload gets a new name when replaced, so the browser may keep it 31 days.
        // The Vercel CDN copy (1 year, no WP fetch per view) is switched on in vercel.json (x-vercel-enable-rewrite-caching).
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2678400, s-maxage=2678400" }],
      },
      {
        // Browser keeps optimized images for 31 days too, same as minimumCacheTTL above
        source: "/_next/image",
        headers: [{ key: "Cache-Control", value: "public, max-age=2678400, immutable" }],
      },
    ];
  },
};

export default nextConfig;
