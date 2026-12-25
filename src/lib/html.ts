// src/lib/html.ts
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", hellip: "…", rarr: "→", divide: "÷", ndash: "–", mdash: "—", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’" };

// WP sends names with HTML entities (&amp; &#8211;); show them as plain text
export const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);

// Term descriptions are stored escaped (&lt;p&gt;..); turn them into clean text
export const plainText = (s: string) => decode(decode(s).replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();

// Like WP wp_trim_words(): first `n` words, then "…" right after the last word (only when something was cut)
export const trimWords = (s: string, n: number) => {
  const words = s.split(" ");
  return words.length > n ? `${words.slice(0, n).join(" ")}…` : s;
};

export const euro =(minor: number) => `€${(minor / 100).toFixed(2)}`;

// Sale badge text like WP ("-44%"); null when the product is not on sale
export const salePercent = (p: { onSale: boolean; price: number; regularPrice: number }) =>
  p.onSale && p.regularPrice > p.price && p.price >= 0 ? `-${Math.round(((p.regularPrice - p.price) / p.regularPrice) * 100)}%` : null;

// "Ex Tax" price. `exMinor` comes from WooCommerce (plugin tax-routes.php, Store API extensions["tls-tax"]).
// No guessing: when WP sent no ex-tax price (plugin missing, price 0) this returns null and the "Ex Tax" line is hidden.
export const exTax = (exMinor?: number) => (exMinor && exMinor > 0 ? euro(exMinor) : null);
