// next.config.ts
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

const nextConfig: NextConfig = {
  cacheComponents: true,
  cacheLife: {
    // For a FAILED WordPress read (cacheLife("failed") in src/lib): retried after a minute.
    // Do NOT use cacheLife("seconds") for failures: an entry that expires in under 5 minutes is
    // "short-lived" and Next then leaves that part out of the static page, so one WP hiccup at build
    // time makes the whole page dynamic (a function call per visit). expire 300 is the lowest that stays static.
    failed: { stale: 60, revalidate: 60, expire: 300 },
  },
  partialPrefetching: true,
  images: {
    // Emergency switch: IMAGES_UNOPTIMIZED=1 (+ redeploy) when the image optimization limit is used up
    unoptimized: process.env.IMAGES_UNOPTIMIZED === "1",
    remotePatterns: hosts.flatMap((hostname) => [
      { protocol: "http" as const, hostname },
      { protocol: "https" as const, hostname },
    ]),
    formats: ["image/avif", "image/webp"],
    qualities: [65, 75],
    // Local WP host can resolve to a LAN IP, which the optimizer blocks by default
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    // Optimized images are kept 31 days (default is 4 hours). WP gives a new upload a new file name.
    minimumCacheTTL: 2678400,
    deviceSizes: [640, 720, 1080, 1320, 1920],
    imageSizes: [128, 160, 256, 512],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // Browser keeps optimized images for 31 days too, same as minimumCacheTTL above
        source: "/_next/image",
        headers: [{ key: "Cache-Control", value: "public, max-age=2678400, immutable" }],
      },
    ];
  },
};

export default nextConfig;
