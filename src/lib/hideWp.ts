// src/lib/hideWp.ts
// SERVER ONLY. Keeps the WordPress address out of everything the browser gets (HTML, JSON, data of "use cache").
// Media: https://<wp>/wp-content/x -> /media/x (next.config.ts rewrites /media/* to WP). Any other link to WP -> its path only.
const clean = (h: string) => h.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
const hosts = [
  ...(process.env.WP_URL ? [clean(process.env.WP_URL)] : []),
  ...(process.env.IMAGE_HOSTS ?? "").split(",").map(clean),
].filter(Boolean);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// "/" or the JSON-escaped "\/"
const SLASH = "(?:\\\\?/)";
const ORIGIN = hosts.length ? `(?:https?:)?${SLASH}{2}(?:${hosts.map(esc).join("|")})` : "";
const MEDIA = ORIGIN ? new RegExp(`${ORIGIN}${SLASH}wp-content${SLASH}`, "g") : null;
const ANY = ORIGIN ? new RegExp(ORIGIN, "g") : null;

export function hideWpUrls(text: string): string {
  if (!MEDIA || !ANY) return text;
  return text
    .replace(MEDIA, (m) => (m.includes("\\") ? "\\/media\\/" : "/media/"))
    .replace(ANY, "");
}

// Same body, status and headers, with the WP address removed (JSON / text answers only)
export async function hideWpResponse(res: Response): Promise<Response> {
  const type = res.headers.get("content-type") ?? "";
  if (!ANY || !/json|text|xml/i.test(type)) return res;
  const headers = new Headers(res.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  return new Response(hideWpUrls(await res.text()), { status: res.status, statusText: res.statusText, headers });
}
