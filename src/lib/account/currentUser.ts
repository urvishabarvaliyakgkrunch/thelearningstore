// src/lib/account/currentUser.ts
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/account/session";
import { getCachedUser } from "@/lib/account/cachedUser";
import { isSessionEnded } from "@/lib/account/wpAccount";
import type { AccountUser } from "@/types/account";

export const getToken = async () => (await cookies()).get(SESSION_COOKIE)?.value ?? "";

type Current = { user: AccountUser; token: string };
// ended = the browser still has a login cookie, but WP refused that token (logged out elsewhere, new password, expired)
type Session = { current: Current | null; ended: boolean };

// One WP call per request (remote cache, one entry per login token)
export const getSession = cache(async (): Promise<Session> => {
  const token = await getToken();
  if (!token) return { current: null, ended: false };
  await connection(); // per-request data: never prerender
  try {
    const user = await getCachedUser(token);
    return user ? { current: { user, token }, ended: false } : { current: null, ended: true };
  } catch {
    return { current: null, ended: false }; // WP busy / down: NOT a logout, the cookie stays
  }
});

// Logged-in user, or null when there is no / an ended login (or WP could not be asked)
export const getCurrentUser = async (): Promise<Current | null> => (await getSession()).current;

// The login is over on WP: the route handler checks it, removes the login cookies and shows the login form.
// (A page cannot change cookies itself.)
export function endSession(): never {
  redirect("/api/account/session-ended/");
}

// Pages that need a login send visitors to the login screen
export async function requireUser(): Promise<Current> {
  const { current, ended } = await getSession();
  if (ended) endSession();
  if (!current) redirect("/my-account/");
  return current;
}

// After a LIVE account call on a page: WP refused the token (the cached user above can be up to a few minutes old)
export function checkSession(res: { ok: boolean; status?: number; code?: string }) {
  if (isSessionEnded(res)) endSession();
}
