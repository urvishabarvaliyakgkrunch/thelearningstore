// src/app/api/account/session-ended/route.ts
// An account page found that WP no longer accepts the login token (lib/account/currentUser.ts endSession). Pages cannot change
// cookies, so they send the visitor here. WP is asked ONCE more (live /me): only a real "token refused" removes the login cookies,
// so a link to this URL can never log a customer out, and a busy WP (429 / down) never counts as a logout.
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { forgetCachedUser } from "@/lib/account/cachedUser";
import { LOGGED_IN_COOKIE, OWNER_COOKIE, SESSION_COOKIE, USER_NAME_COOKIE } from "@/lib/account/session";
import { accountCall, isSessionEnded } from "@/lib/account/wpAccount";

export async function GET(req: NextRequest) {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const to = (path: string) => {
    const res = NextResponse.redirect(new URL(path, req.url), 303);
    res.headers.set("Cache-Control", "no-store");
    return res;
  };
  if (!token) return to("/my-account/");
  const me = await accountCall("/me", { token });
  if (me.ok) return to("/my-account/"); // still valid: nothing is removed
  // WP busy / down: nothing is removed, and the login page does not send the visitor back here (no loop of WP calls)
  if (!isSessionEnded(me)) return to("/my-account/?session=busy");
  forgetCachedUser(token);
  const res = to("/my-account/?session=ended");
  for (const name of [SESSION_COOKIE, LOGGED_IN_COOKIE, USER_NAME_COOKIE, OWNER_COOKIE]) res.cookies.delete(name);
  return res;
}
