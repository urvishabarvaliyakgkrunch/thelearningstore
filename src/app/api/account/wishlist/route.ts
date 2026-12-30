// src/app/api/account/wishlist/route.ts
// Saved wishlist ids of the logged-in customer (WP user meta). Never cached. Guests get 401 and keep the browser list.
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/account/session";
import { accountCall } from "@/lib/account/wpAccount";

const NO_STORE = { "Cache-Control": "no-store" };
type Reply = { ids: number[] };

async function call(method: "GET" | "POST", body?: object) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ ids: [] }, { status: 401, headers: NO_STORE });
  const res = await accountCall<Reply>("/wishlist", { method, body, token });
  if (!res.ok) return NextResponse.json({ ids: [] }, { status: res.status === 401 ? 401 : 502, headers: NO_STORE });
  return NextResponse.json({ ids: res.data.ids }, { headers: NO_STORE });
}

export const GET = () => call("GET");

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { ids?: unknown; add?: unknown; remove?: unknown } | null;
  const nums = (v: unknown) => (Array.isArray(v) ? v.filter((n): n is number => typeof n === "number").slice(-100) : []);
  // small changes (add / remove) are safe; a whole list ("ids") is only for old browser code
  if (Array.isArray(body?.add) || Array.isArray(body?.remove)) return call("POST", { add: nums(body?.add), remove: nums(body?.remove) });
  return call("POST", { ids: nums(body?.ids) });
}
