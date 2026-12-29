// src/lib/account/wpAccount.ts
// Server-only calls to the "TLS Account (Headless)" WP plugin (tls-account/v1). Never cached: per-user data.
import { wpFetch } from "@/lib/wpFetch";

// code: WP error code. "tls_auth" = the plugin says the login token is no longer valid (logged out elsewhere, new password)
type Reply<T> = { ok: true; data: T } | { ok: false; error: string; status: number; code?: string };

export async function accountCall<T>(path: string, opts: { method?: "GET" | "POST"; body?: object; token?: string } = {}): Promise<Reply<T>> {
  try {
    const res = await wpFetch(`${process.env.WP_URL}/wp-json/tls-account/v1${path}`, {
      method: opts.method ?? "GET",
      cache: "no-store",
      deadlineMs: 30_000,
      keepOrigin: path.startsWith("/downloads"), // file links open on WP
      headers: { "Content-Type": "application/json", ...(opts.token ? { Authorization: `Bearer ${opts.token}`, "X-TLS-Token": opts.token } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as (T & { message?: string; code?: string }) | null;
    if (res.ok && json) return { ok: true, data: json };
    const code = typeof json?.code === "string" ? json.code : undefined;
    const missing = res.status === 404 && code === "rest_no_route";
    return { ok: false, status: res.status, code, error: missing ? "Account service is not installed on WordPress yet." : String(json?.message ?? "Something went wrong. Please try again.") };
  } catch {
    return { ok: false, status: 0, error: "Could not reach the shop. Please try again." };
  }
}

// WP really refused the login token (401 from the plugin's auth check), not a busy host / 429 / network failure
export const isSessionEnded = (res: { ok: boolean; status?: number; code?: string }) => !res.ok && res.status === 401 && res.code === "tls_auth";
