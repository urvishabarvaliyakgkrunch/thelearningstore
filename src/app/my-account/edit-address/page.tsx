// src/app/my-account/edit-address/page.tsx
import type { Metadata } from "next";
import { ADDRESSES } from "@/components/account/accountStyles";
import AccountFrame from "@/components/account/AccountFrame";
import AddressCard from "@/components/account/AddressCard";
import { requireUser } from "@/lib/account/currentUser";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Addresses", robots: { index: false, follow: false } };

export default async function Page() {
  const { user } = await requireUser();
  return (
    <AccountFrame active="edit-address" title="Addresses">
      <p>The following addresses will be used on the checkout page by default.</p>
      <div className={`u-columns woocommerce-Addresses col2-set addresses ${ADDRESSES}`}>
        <AddressCard type="billing" address={user.billing} />
        <AddressCard type="shipping" address={user.shipping} />
      </div>
    </AccountFrame>
  );
}
