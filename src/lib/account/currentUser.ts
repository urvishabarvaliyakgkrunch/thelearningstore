// src/lib/account/currentUser.ts
import { cache } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/account/session";
import { getCachedUser } from "@/lib/account/cachedUser";
import type { AccountUser } from "@/types/account";

export const getToken = async () => (await cookies()).get(SESSION_COOKIE)?.value ?? "";

// Logged-in user (one WP call per request), or null when there is no / an expired login
export const getCurrentUser = cache(async (): Promise<{ user: AccountUser; token: string } | null> => {
  const token = await getToken();
  if (!token) return null;
  await connection(); // per-request data: never prerender
  const user = await getCachedUser(token).catch(() => null); // remote cache, one entry per login token
  return user ? { user, token } : null;
});

// Pages that need a login send visitors to the login screen
export async function requireUser() {
  const current = await getCurrentUser();
  if (!current) redirect("/my-account/");
  return current;
}
