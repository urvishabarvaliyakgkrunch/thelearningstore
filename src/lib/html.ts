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

export const euro = (minor: number) => `€${(minor / 100).toFixed(2)}`;

// Irish VAT 23%, same as the "Ex Tax" figure on the live shop
export const exTax = (minor: number) => euro(Math.round(minor / 1.23));
