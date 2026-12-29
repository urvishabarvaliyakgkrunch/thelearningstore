// src/lib/account/cachedUser.ts
// Logged-in customer (/me) in the shared remote cache, one entry per login token. Same idea as the MCG shop.
import { createHash } from "crypto";
import { cacheLife, cacheTag, revalidateTag, updateTag } from "next/cache";
import { accountCall, isSessionEnded } from "@/lib/account/wpAccount";
import type { AccountUser } from "@/types/account";

// Tag from a hash, so the login token itself never appears in a tag name
const userTag = (token: string) => `account-user-${createHash("sha256").update(token).digest("hex").slice(0, 24)}`;

// null = WP refused this token (401 tls_auth). That is final (a dead token never comes back), so it may be cached.
// Throws on any other failure (WP down, 429, 5xx, timeout), so a busy host is never cached as "logged out".
export async function getCachedUser(token: string): Promise<AccountUser | null> {
  "use cache: remote";
  cacheTag(userTag(token));
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  const res = await accountCall<AccountUser>("/me", { token });
  if (res.ok) return res.data;
  if (isSessionEnded(res)) return null;
  throw new Error("account user unavailable");
}

// Server Actions only: call after saving details / an address, or on login / logout
export function clearCachedUser(token: string | undefined) {
  if (token) updateTag(userTag(token));
}

// Route Handlers (no updateTag there): drop the cached user of a token WP has refused
export function forgetCachedUser(token: string | undefined) {
  if (token) revalidateTag(userTag(token), { expire: 0 });
}
