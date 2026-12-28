// src/app/my-account/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import Link from "@/components/layout/SkelLink";
import { logoutAction } from "@/app/actions/account";
import AccountForms from "@/components/account/AccountForms";
import AccountFrame, { GuestFrame } from "@/components/account/AccountFrame";
import { getCurrentUser } from "@/lib/account/currentUser";
import { getPageTitle } from "@/lib/wpPageTitle";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const generateMetadata = (): Promise<Metadata> => pageMetadata("my-account", { robots: { index: false, follow: false } });

export default async function Page() {
  const [current, title] = await Promise.all([getCurrentUser(), getPageTitle("my-account")]);
  if (!current) return <GuestFrame title={title}><AccountForms privacyHref="/privacy/" /></GuestFrame>;
  const { user } = current;
  return (
    <AccountFrame active="dashboard" title={title}>
      <form id="kg-logout-form" action={logoutAction} />
      <p>Hello <strong>{user.display_name}</strong> (not <strong>{user.display_name}</strong>? <button type="submit" form="kg-logout-form" className="kg-logout-inline">Log out</button>)</p>
      <p>
        From your account dashboard you can view your <Link href="/my-account/orders/">recent orders</Link>, manage your <Link href="/my-account/edit-address/">shipping and billing addresses</Link>, and <Link href="/my-account/edit-account/">edit your password and account details</Link>.
      </p>
    </AccountFrame>
  );
}
