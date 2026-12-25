// src/lib/account/wpAccount.ts
// Server-only calls to the "TLS Account (Headless)" WP plugin (tls-account/v1). Never cached: per-user data.
import { wpFetch } from "@/lib/wpFetch";

type Reply<T> = { ok: true; data: T } | { ok: false; error: string; status: number };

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
    const json = (await res.json().catch(() => null)) as (T & { message?: string }) | null;
    if (res.ok && json) return { ok: true, data: json };
    const missing = res.status === 404 && json && (json as { code?: string }).code === "rest_no_route";
    return { ok: false, status: res.status, error: missing ? "Account service is not installed on WordPress yet." : String(json?.message ?? "Something went wrong. Please try again.") };
  } catch {
    return { ok: false, status: 0, error: "Could not reach the shop. Please try again." };
  }
}
