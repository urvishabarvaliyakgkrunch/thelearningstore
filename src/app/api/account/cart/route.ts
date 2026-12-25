// src/app/api/account/cart/route.ts
// Saved cart items of the logged-in customer (WP user meta, plugin tls-account/v1/saved-cart). Never cached.
// Guests get 401 and keep the browser cart only.
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/account/session";
import { accountCall } from "@/lib/account/wpAccount";

const NO_STORE = { "Cache-Control": "no-store" };
type Reply = { items: unknown[] };

async function call(method: "GET" | "POST", body?: object) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ items: [] }, { status: 401, headers: NO_STORE });
  const res = await accountCall<Reply>("/saved-cart", { method, body, token });
  if (!res.ok) return NextResponse.json({ items: [] }, { status: res.status === 401 ? 401 : 502, headers: NO_STORE });
  return NextResponse.json({ items: res.data.items }, { headers: NO_STORE });
}

export const GET = () => call("GET");

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { items?: unknown } | null;
  return call("POST", { items: Array.isArray(body?.items) ? body.items.slice(0, 100) : [] });
}
