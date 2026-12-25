// src/lib/wpUrl.ts
// Images live on the WordPress host; data files keep only the path (/wp-content/...)
// WP images are served from our own /media/ path (next.config.ts rewrite): the browser never sees the WP host.
// Data from WP already arrives as /media/... (lib/hideWp.ts); a raw /wp-content/ path is mapped here.
export const wpImage = (path: string) => (path.startsWith("/wp-content/") ? `/media/${path.slice(12)}` : path);

// Shown wherever a product / category / brand / post has no image (WooCommerce placeholder on the WP host)
export const PLACEHOLDER_IMAGE = "/media/uploads/woocommerce-placeholder-300x300.webp";
// WP sometimes sends its own placeholder path (woocommerce-placeholder.png, a file that is missing there): that counts as "no image" too
export const wpImageOr = (path?: string | null) => wpImage(path && !path.includes("woocommerce-placeholder") ? path : PLACEHOLDER_IMAGE);
