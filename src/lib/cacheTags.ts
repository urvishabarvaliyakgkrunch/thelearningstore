// src/lib/cacheTags.ts
// Shared cache tag names. Clear one with /api/revalidate/?secret=...&tag=<name>.
// No ?tag= clears PRODUCTS_TAG; ?tag=all clears every export of this file.

// Everything product/catalog related (lists, product pages, related products, price rules)
export const PRODUCTS_TAG = "products";

// Category tree, category pages and per-category config
export const CATEGORIES_TAG = "categories";

// Header + main menu + footer: one combined WP read (one GraphQL call), clears all at once
export const GLOBAL_TAG = "global";

// Home page content (WP page / ACF)
export const HOME_PAGE_TAG = "home-page";

// WP blog posts: list (+ home cards) and one post
export const BLOG_LIST_TAG = "blog-list";
export const blogPostTag = (slug: string) => `blog-post-${slug}`;

// Generic WP pages rendered by a catch-all /[slug]/ route
export const WP_PAGES_TAG = "wp-pages";

// Rank Math head data (title/description/OG/robots/canonical)
export const SEO_TAG = "seo";
