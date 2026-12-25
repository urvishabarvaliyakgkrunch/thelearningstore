// src/app/api/footer-icon/route.ts
// /api/footer-icon/?n=<payment name>&v=<hash> -> a big footer payment icon (WP ACF SVG) as its own file.
// Big icons (PayPal = 88KB, has a base64 image inside) were inline on EVERY page (HTML + RSC payload 2x);
// as a file the browser downloads it once. `v` changes when WP changes the icon, so the long cache is safe.
import { getGlobal } from "@/lib/wpGlobal";

export async function GET(request: Request) {
  const name = (new URL(request.url).searchParams.get("n") ?? "").toLowerCase();
  const icon = (await getGlobal()).footer.payments.find((p) => p.name.toLowerCase() === name)?.icon ?? "";
  if (!icon.startsWith("<svg")) return new Response("Not found", { status: 404 });
  return new Response(icon, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
