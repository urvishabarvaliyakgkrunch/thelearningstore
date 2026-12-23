// src/lib/wpUrl.ts
// Images live on the WordPress host; data files keep only the path (/wp-content/...)
const WP = process.env.NEXT_PUBLIC_WP_URL ?? "";

export const wpImage = (path: string) => (path.startsWith("http") ? path : `${WP}${path}`);
