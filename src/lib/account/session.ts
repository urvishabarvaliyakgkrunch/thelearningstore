// src/lib/account/session.ts
import { headers } from "next/headers";

// WP login token lives in an httpOnly cookie, so scripts in the browser can never read it.
export const SESSION_COOKIE = "tls_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // same 30 days as the WP plugin

// "Secure" only when the visitor really uses https (Vercel / live set x-forwarded-proto). NOT from NODE_ENV: a production
// build opened over plain http (npm run start on a LAN IP / WAMP host) would otherwise get its cookies dropped by the
// browser, and the next page click looks like a logout. (http://localhost is treated as secure by browsers, so it worked.)
async function isHttps(): Promise<boolean> {
  const proto = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim();
  return proto === "https";
}

export async function sessionCookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, secure: await isHttps(), path: "/", maxAge: SESSION_MAX_AGE };
}

// Browser-readable "someone is logged in" flag for the cached header. Holds nothing private and grants nothing:
// every account page still checks SESSION_COOKIE on the server.
export const LOGGED_IN_COOKIE = "tls_logged_in";
export async function loggedInCookieOptions() {
  return { sameSite: "lax" as const, secure: await isHttps(), path: "/", maxAge: SESSION_MAX_AGE };
}

// First name for the header ("Hi, Anna"). Same idea as the flag above: readable by the browser, not a secret.
export const USER_NAME_COOKIE = "tls_user_name";

// Says WHICH customer is logged in (short hash of the token, not a secret, grants nothing). Lets the browser notice a login as
// another customer without a page refresh and drop the previous customer's wishlist (components/lists/WishlistSync.tsx).
export const OWNER_COOKIE = "tls_wl_owner";
