// src/lib/siteUrl.ts
// Public address of this site (no trailing slash), for canonical links, sitemaps and JSON-LD.
// NEXT_PUBLIC_SITE_URL wins; on Vercel without it, the production domain Vercel gives every build.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || vercel || "http://localhost:3000").replace(/\/$/, "");
