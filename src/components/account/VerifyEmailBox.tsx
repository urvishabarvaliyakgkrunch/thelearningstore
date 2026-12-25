// src/components/account/VerifyEmailBox.tsx
"use client";

import { useActionState } from "react";
import { sendVerifyEmailAction } from "@/app/actions/account";
import Notice from "./Notice";
import SubmitButton from "./SubmitButton";

// Same box as WooCommerce: confirm the email to link past (guest) orders to this account
export default function VerifyEmailBox() {
  const [state, action, pending] = useActionState(async () => sendVerifyEmailAction(), null);
  return (
    <>
      <Notice state={state} />
      {!state?.ok && (
        <form action={action} className="woocommerce-message woocommerce-message--info woocommerce-Message woocommerce-Message--info woocommerce-info">
          <SubmitButton pending={pending}>Confirm email address</SubmitButton>
          Confirm your email address to check for past orders and link them to your account.
        </form>
      )}
    </>
  );
}
