// src/app/my-account/lost-password/page.tsx
import type { Metadata } from "next";
import { GuestFrame } from "@/components/account/AccountFrame";
import { LostPasswordForm, ResetPasswordForm } from "@/components/account/LostPasswordForm";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Lost password", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: PageProps<"/my-account/lost-password">) {
  const q = await searchParams;
  const key = typeof q.key === "string" ? q.key : "";
  const login = typeof q.login === "string" ? q.login : "";
  return (
    <GuestFrame title="Lost password">
      {key && login ? <ResetPasswordForm resetKey={key} login={login} /> : <LostPasswordForm />}
    </GuestFrame>
  );
}
