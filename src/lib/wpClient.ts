// src/lib/wpClient.ts
// How our server introduces itself to the WordPress host: an honest, fixed User-Agent (Node's default is "node"), so the host's
// firewall / rate limit (Imunify360 on StackStaging) can whitelist the Next.js server by this name, next to its IPs.
export const WP_CLIENT_UA = "TheLearningStore-Next/1.0 (+headless shop server)";

// "Soft status": the host's firewall blocks a whole IP (429) after many 4xx answers (missing product, wrong coupon ...).
// We ask WP (plugin file soft-status.php) to send those as HTTP 200 + header X-TLS-Status: <real status>; wpServerFetch
// turns them back into the real status, so every caller still sees 404 / 400 / 401 as before. Old WP without the file: no change.
const SOFT_REQUEST_HEADER = "X-TLS-Soft-Status";
const SOFT_RESPONSE_HEADER = "x-tls-status";

// Adds the User-Agent unless the caller set one, and asks WP for soft 4xx answers
export function withClientUa(headers?: HeadersInit): Headers {
  const h = new Headers(headers);
  if (!h.has("user-agent")) h.set("User-Agent", WP_CLIENT_UA);
  h.set(SOFT_REQUEST_HEADER, "1");
  return h;
}

// A soft answer (200 + X-TLS-Status) back to its real status; any other answer unchanged
export function realStatus(res: Response): Response {
  const real = Number(res.headers.get(SOFT_RESPONSE_HEADER));
  if (res.status !== 200 || !Number.isInteger(real) || real < 400 || real > 599) return res;
  return new Response(res.body, { status: real, statusText: "", headers: res.headers });
}

// fetch() to the WP host: our User-Agent + soft-status request, real status restored. Every server call to WP uses this.
export async function wpServerFetch(url: string, init: RequestInit = {}): Promise<Response> {
  return realStatus(await fetch(url, { ...init, headers: withClientUa(init.headers) }));
}
