// src/app/api/account/addresses/route.ts
// Saved billing / shipping address of the logged-in customer, to pre-fill checkout. Browser: never cached.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/account/session";
import { getCachedUser } from "@/lib/account/cachedUser";

export async function GET() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // same 5-minute /me cache as My account (cleared when the customer saves an address)
  const user = token ? await getCachedUser(token).catch(() => null) : null;
  const body = user ? { billing: user.billing, shipping: user.shipping, email: user.email } : null;
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
