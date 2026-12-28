// /api/wp-icon/?p=plugins/<plugin>/.../logo.svg -> an icon file of WordPress (a payment method logo on the checkout), read
// by OUR server. The browser cannot ask /media/ for it itself: Vercel passes the browser's user agent on and the WP firewall
// answers 403 to that; next/image shows an SVG as it is (not optimized), so the browser asked /media/ directly.
// Only images under wp-content/plugins or uploads; a failed read is never cached.
import { wpFetch } from "@/lib/wpFetch";

const ALLOWED = /^(plugins|uploads)\/[\w\-./]+\.(svg|png|jpe?g|webp|gif)$/i;
const TYPES: Record<string, string> = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("p") ?? "";
  if (!ALLOWED.test(path) || path.includes("..")) return new Response("Not found", { status: 404 });
  try {
    const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-content/${path}`, { deadlineMs: 15_000, timeoutMs: 10_000, keepOrigin: true });
    if (!res.ok) return new Response("Not found", { status: 404 });
    return new Response(await res.arrayBuffer(), {
      headers: { "Content-Type": TYPES[path.split(".").pop()!.toLowerCase()] ?? "application/octet-stream", "Cache-Control": "public, max-age=2678400, s-maxage=2678400" },
    });
  } catch {
    return new Response("Unavailable", { status: 502 });
  }
}
