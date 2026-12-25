// src/app/my-account/edit-account/page.tsx
import type { Metadata } from "next";
import AccountDetailsForm from "@/components/account/AccountDetailsForm";
import AccountFrame from "@/components/account/AccountFrame";
import { requireUser } from "@/lib/account/currentUser";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Account details", robots: { index: false, follow: false } };

export default async function Page() {
  const { user } = await requireUser();
  return <AccountFrame active="edit-account" title="Account details"><AccountDetailsForm user={user} /></AccountFrame>;
}
