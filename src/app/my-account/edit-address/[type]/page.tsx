// src/app/my-account/edit-address/[type]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountFrame from "@/components/account/AccountFrame";
import AddressForm from "@/components/account/AddressForm";
import { requireUser } from "@/lib/account/currentUser";
import { getCheckoutConfigOrNull } from "@/lib/checkoutConfig";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Edit address", robots: { index: false, follow: false } };

export default async function Page({ params }: PageProps<"/my-account/edit-address/[type]">) {
  const { type } = await params;
  if (type !== "billing" && type !== "shipping") notFound();
  const [{ user }, config] = await Promise.all([requireUser(), getCheckoutConfigOrNull()]);
  const countries = config?.all_countries ?? config?.countries ?? [];
  return (
    <AccountFrame active="edit-address" title={type === "billing" ? "Billing address" : "Shipping address"}>
      <AddressForm type={type} address={type === "billing" ? { ...user.billing, email: user.billing.email || user.email } : user.shipping} countries={countries} defaultCountry={config?.default_country ?? ""} />
    </AccountFrame>
  );
}
