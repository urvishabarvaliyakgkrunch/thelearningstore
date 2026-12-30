// src/components/account/LostPasswordForm.tsx
"use client";

import { useActionState } from "react";
import { lostPasswordAction, resetPasswordAction } from "@/app/actions/account";
import Field from "@/components/account/Field";
import Notice from "@/components/account/Notice";
import SubmitButton from "@/components/account/SubmitButton";
import { submitRow } from "@/components/account/guestStyles";

export function LostPasswordForm() {
  const [state, action, pending] = useActionState(lostPasswordAction, null);
  return (
    <form action={action} className="woocommerce-ResetPassword lost_reset_password">
      <p>Lost your password? Please enter your username or email address. You will receive a link to create a new password via email.</p>
      <Notice state={state} />
      <Field look="lost" id="user_login" name="login" label="Username or email" autoComplete="username" />
      <p className={`woocommerce-form-row form-row ${submitRow("mb-[8px]!")}`}><SubmitButton mt="mt-[8px]" pending={pending}>Reset password</SubmitButton></p>
    </form>
  );
}

export function ResetPasswordForm({ resetKey, login }: { resetKey: string; login: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, null);
  return (
    <form action={action} className="woocommerce-ResetPassword lost_reset_password">
      <input type="hidden" name="key" value={resetKey} />
      <input type="hidden" name="login" value={login} />
      <p>Enter a new password below.</p>
      <Notice state={state} />
      <Field look="lost" id="password_1" name="password" label="New password" type="password" autoComplete="new-password" />
      <Field look="lost" id="password_2" name="confirm" label="Re-enter new password" type="password" autoComplete="new-password" />
      <p className={`woocommerce-form-row form-row ${submitRow("mb-[8px]!")}`}><SubmitButton mt="mt-[8px]" pending={pending}>Save</SubmitButton></p>
    </form>
  );
}
