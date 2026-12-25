// src/lib/cacheTags.ts
// Shared cache tag names. Clear one with /api/revalidate/?secret=...&tag=<name>.
// No ?tag= clears PRODUCTS_TAG; ?tag=all clears every export of this file.

// Everything product/catalog related (lists, product pages, related products, price rules)
export const PRODUCTS_TAG = "products";

// Category tree, category pages and per-category config
export const CATEGORIES_TAG = "categories";

// Layout (every page): header + menus + footer. GLOBAL_TAG clears all of it at once,
// the three below clear just one part.
export const GLOBAL_TAG = "global";
// Header: logo, top bar, right-hand menu
export const HEADER_TAG = "header";
// Mega menu built from the WooCommerce category tree
export const MAIN_MENU_TAG = "main-menu";
// Footer: above-footer block, newsletter, copyright, link columns
export const FOOTER_TAG = "footer";

// Home page content (WP page / ACF)
export const HOME_PAGE_TAG = "home-page";

// WP blog posts: list (+ home cards) and one post
export const BLOG_LIST_TAG = "blog-list";
export const blogPostTag = (slug: string) => `blog-post-${slug}`;

// WP content pages (about-us, delivery, privacy, terms-conditions): WP_PAGES_TAG = all of them,
// wpPageTag(slug) = just one (/api/revalidate/?page=about-us)
export const WP_PAGES_TAG = "wp-pages";
export const wpPageTag = (slug: string) => `wp-page-${slug}`;

// Rank Math head data (title/description/OG/robots/canonical)
export const SEO_TAG = "seo";

// Single product page (one entry per slug): /api/revalidate/?product=slug
export const productTag = (slug: string) => `product-${slug}`;

// One category's product lists (/product-category/x/): /api/revalidate/?category=<id>
export const categoryTag = (id: number | string) => `category-${id}`;

// Home page product sliders (Top sellers / New products): /api/revalidate/?tag=home-products
export const HOME_PRODUCTS_TAG = "home-products";

// Brands: A-Z list (/brands/) = BRANDS_TAG, one brand's product lists = brandTag(id)
export const BRANDS_TAG = "brands";
export const brandTag = (id: number | string) => `brand-${id}`;

// Product search results (/search/?s=...): one entry per search word
export const SEARCH_TAG = "search";

// Related / upsell product ids of one product are tagged with productTag(slug) (same as the product itself)

// Checkout settings from WP (payment methods, delivery countries + counties): /api/revalidate/?tag=checkout
export const CHECKOUT_TAG = "checkout";

// Product reviews (list on the product page). One product's reviews also carry productTag(slug).
export const REVIEWS_TAG = "reviews";

// Blog view counts (all posts, /api/blog-views/ GET): cached 5 minutes; a new view (POST) is always live
export const BLOG_VIEWS_TAG = "blog-views";
