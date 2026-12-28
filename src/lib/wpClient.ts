// src/lib/wpClient.ts
// How our server introduces itself to the WordPress host: an honest, fixed User-Agent (Node's default is "node"), so the host's
// firewall / rate limit (Imunify360 on StackStaging) can whitelist the Next.js server by this name, next to its IPs.
export const WP_CLIENT_UA = "TheLearningStore-Next/1.0 (+headless shop server)";

// Adds the User-Agent unless the caller set one
export function withClientUa(headers?: HeadersInit): Headers {
  const h = new Headers(headers);
  if (!h.has("user-agent")) h.set("User-Agent", WP_CLIENT_UA);
  return h;
}
