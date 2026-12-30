// src/app/my-account/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import Link from "@/components/layout/SkelLink";
import { logoutAction } from "@/app/actions/account";
import AccountForms from "@/components/account/AccountForms";
import { LINK } from "@/components/account/accountStyles";
import AccountFrame, { GuestFrame } from "@/components/account/AccountFrame";
import { endSession, getSession } from "@/lib/account/currentUser";
import { getPageTitle } from "@/lib/wpPageTitle";
import type { FormState } from "@/types/account";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const generateMetadata = (): Promise<Metadata> => pageMetadata("my-account", { robots: { index: false, follow: false } });

// ?session= from /api/account/session-ended/: ended = WP refused the old login token; busy = WP could not be asked
const SESSION_NOTICE: Record<string, FormState> = {
  ended: { error: "Your session has ended. Please log in again." },
  busy: { error: "Could not reach the shop. Please try again in a moment." },
};

export default async function Page({ searchParams }: PageProps<"/my-account">) {
  const [{ current, ended }, title, sp] = await Promise.all([getSession(), getPageTitle("my-account"), searchParams]);
  const flag = typeof sp.session === "string" ? sp.session : "";
  if (ended && flag !== "busy") endSession(); // login cookies are still there: remove them first (route handler)
  if (!current) return <GuestFrame title={title}><AccountForms privacyHref="/privacy/" notice={SESSION_NOTICE[flag] ?? null} /></GuestFrame>;
  const { user } = current;
  return (
    <AccountFrame active="dashboard" title={title}>
      <form id="kg-logout-form" action={logoutAction} />
      <p>Hello <strong>{user.display_name}</strong> (not <strong>{user.display_name}</strong>? <button type="submit" form="kg-logout-form" className="kg-logout-inline items-center justify-center [transition:background-color_0.15s_ease,border-color_0.15s_ease,box-shadow_0.15s_ease]">Log out</button>)</p>
      <p>
        From your account dashboard you can view your <Link className={LINK} href="/my-account/orders/">recent orders</Link>, manage your <Link className={LINK} href="/my-account/edit-address/">shipping and billing addresses</Link>, and <Link className={LINK} href="/my-account/edit-account/">edit your password and account details</Link>.
      </p>
    </AccountFrame>
  );
}
