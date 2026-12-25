// src/proxy.ts
// DEV ONLY: a browser reload with DevTools "Disable cache" (or Ctrl+Shift+R) sends `cache-control: no-cache`,
// and `next dev` then bypasses every "use cache" entry (= WP is called again on each reload).
// We drop that header here, so the cache is cleared ONLY through /api/revalidate/?secret=...
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === "production") return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.delete("cache-control");
  headers.delete("pragma");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Pages + API only, not static files / images
  // Only on local hosts: on Vercel this never matches, so a visitor never starts a proxy run (each run is billed)
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff2?)$).*)",
      has: [{ type: "host", value: "(localhost|127\\.0\\.0\\.1|192\\.168\\..*|10\\..*)(:\\d+)?" }],
    },
  ],
};
