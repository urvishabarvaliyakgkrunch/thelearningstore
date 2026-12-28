// src/lib/sitemapIds.ts
// Names of the split sitemaps (/sitemaps/sitemap/<id>.xml) and the fixed pages of this site (no WP read needed for those).
export const SITEMAP_IDS = ["pages", "products", "categories", "brands", "tags", "colors", "blog"];

// Pages people should find in search (cart, checkout, account, wishlist, compare and search are left out on purpose)
export const STATIC_PAGES = [
  "/", "/shop/", "/new-products/", "/brands/", "/about-us/", "/delivery/", "/privacy/", "/terms-conditions/",
  "/contact-us/", "/school-secretary/", "/craft-ideas-latest-product-news-from-the-learning-store/",
];
