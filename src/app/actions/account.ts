// src/app/actions/account.ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { LOGGED_IN_COOKIE, OWNER_COOKIE, loggedInCookieOptions, SESSION_COOKIE, sessionCookieOptions, USER_NAME_COOKIE } from "@/lib/account/session";
import { accountCall } from "@/lib/account/wpAccount";
import { getToken } from "@/lib/account/currentUser";
import { clearCachedUser } from "@/lib/account/cachedUser";
import type { AccountUser, AddressType, FormState } from "@/types/account";

type Session = { token: string; user: AccountUser };
const text = (d: FormData, k: string) => String(d.get(k) ?? "").trim();
const raw = (d: FormData, k: string) => String(d.get(k) ?? "");

async function start(token: string, user?: AccountUser) {
  const jar = await cookies();
  const [session, flag] = await Promise.all([sessionCookieOptions(), loggedInCookieOptions()]);
  jar.set(SESSION_COOKIE, token, session);
  jar.set(LOGGED_IN_COOKIE, "1", flag);
  jar.set(OWNER_COOKIE, createHash("sha256").update(token.split(".")[0] + (user?.id ?? "")).digest("hex").slice(0, 12), flag);
  const name = (user?.first_name || user?.display_name || "").trim().slice(0, 40);
  if (name) jar.set(USER_NAME_COOKIE, name, flag);
}

export async function loginAction(_p: FormState, d: FormData): Promise<FormState> {
  const res = await accountCall<Session>("/login", { method: "POST", body: { login: text(d, "login"), password: raw(d, "password") } });
  if (!res.ok) return { error: res.error };
  await start(res.data.token, res.data.user);
  redirect("/my-account/");
}

export async function registerAction(_p: FormState, d: FormData): Promise<FormState> {
  const res = await accountCall<Session>("/register", { method: "POST", body: { username: text(d, "username"), email: text(d, "email"), password: raw(d, "password") } });
  if (!res.ok) return { error: res.error };
  await start(res.data.token, res.data.user); // new customer is logged straight in
  redirect("/my-account/");
}

export async function lostPasswordAction(_p: FormState, d: FormData): Promise<FormState> {
  const res = await accountCall("/lost-password", { method: "POST", body: { login: text(d, "login") } });
  return res.ok ? { ok: "Password reset email has been sent." } : { error: res.error };
}

export async function resetPasswordAction(_p: FormState, d: FormData): Promise<FormState> {
  const password = raw(d, "password");
  if (password !== raw(d, "confirm")) return { error: "Passwords do not match." };
  const res = await accountCall("/reset-password", { method: "POST", body: { key: text(d, "key"), login: text(d, "login"), password } });
  return res.ok ? { ok: "Your password has been reset. You can log in now." } : { error: res.error };
}

export async function logoutAction(): Promise<void> {
  const token = await getToken();
  clearCachedUser(token);
  if (token) await accountCall("/logout", { method: "POST", token });
  (await cookies()).delete(SESSION_COOKIE);
  (await cookies()).delete(LOGGED_IN_COOKIE);
  (await cookies()).delete(USER_NAME_COOKIE);
  (await cookies()).delete(OWNER_COOKIE);
  redirect("/my-account/");
}

export async function saveDetailsAction(_p: FormState, d: FormData): Promise<FormState> {
  const token = await getToken();
  if (!token) redirect("/my-account/");
  if (raw(d, "new_password") !== raw(d, "confirm_password")) return { error: "New passwords do not match." };
  const body = Object.fromEntries(["first_name", "last_name", "display_name", "email", "current_password", "new_password"].map((k) => [k, k.endsWith("password") ? raw(d, k) : text(d, k)]));
  const res = await accountCall<Session>("/me", { method: "POST", token, body });
  if (!res.ok) return { error: res.error };
  clearCachedUser(token); // old token entry must not show old details
  await start(res.data.token, res.data.user); // a password change gives a new token
  return { ok: "Account details changed successfully." };
}

export async function saveAddressAction(_p: FormState, d: FormData): Promise<FormState> {
  const token = await getToken();
  if (!token) redirect("/my-account/");
  const type: AddressType = text(d, "type") === "shipping" ? "shipping" : "billing";
  const body: Record<string, string> = {};
  for (const [k, v] of d.entries()) if (typeof v === "string" && k !== "type" && !k.startsWith("$")) body[k] = v.trim();
  const res = await accountCall(`/address/${type}`, { method: "POST", token, body });
  if (!res.ok) return { error: res.error };
  clearCachedUser(token); // next page must not show the old address
  redirect("/my-account/edit-address/");
}

// "Confirm email address" box on My account > Orders: sends the signed link to the account email
export async function sendVerifyEmailAction(): Promise<FormState> {
  const res = await accountCall("/verify-email/send", { method: "POST", token: await getToken() });
  return res.ok ? { ok: "We have sent a confirmation link to your email address." } : { error: res.error };
}
