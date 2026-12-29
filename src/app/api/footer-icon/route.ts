// src/app/api/footer-icon/route.ts
// /api/footer-icon/?n=<payment name>&v=<hash> -> a big footer payment icon (WP ACF SVG) as its own file.
// Big icons (PayPal = 88KB, has a base64 image inside) were inline on EVERY page (HTML + RSC payload 2x);
// as a file the browser downloads it once. `v` changes when WP changes the icon, so the long cache is safe.
import { getGlobal } from "@/lib/wpGlobal";
import type { GlobalContent } from "@/types/global";

// The footer asks for all its icons AT ONCE (4 requests): with the layout not cached yet, each one asked WP for the whole
// layout (graphql + categories), 4x into a rate-limited host. Now the requests of this instance share one read,
// and a failed read is not asked again for 60 s (the icon answers 503 meanwhile, the browser shows no icon).
const FAIL_PAUSE_MS = 60_000;
let inflight: Promise<GlobalContent> | null = null;
let failedUntil = 0;

function sharedGlobal(): Promise<GlobalContent> {
  inflight ??= getGlobal()
    .catch((err) => {
      failedUntil = Date.now() + FAIL_PAUSE_MS;
      throw err;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

const busy = () =>
  new Response("Busy", { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": String(FAIL_PAUSE_MS / 1000) } });

export async function GET(request: Request) {
  const name = (new URL(request.url).searchParams.get("n") ?? "").toLowerCase();
  if (Date.now() < failedUntil) return busy();
  let global: GlobalContent;
  try {
    global = await sharedGlobal();
  } catch {
    return busy();
  }
  const icon = global.footer.payments.find((p) => p.name.toLowerCase() === name)?.icon ?? "";
  if (!icon.startsWith("<svg")) return new Response("Not found", { status: 404 });
  return new Response(icon, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
