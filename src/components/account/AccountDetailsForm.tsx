// src/components/account/AccountDetailsForm.tsx
"use client";

import { useActionState } from "react";
import { saveDetailsAction } from "@/app/actions/account";
import Field from "@/components/account/Field";
import Notice from "@/components/account/Notice";
import SubmitButton from "@/components/account/SubmitButton";
import type { AccountUser } from "@/types/account";
import { FIELDSET, LEGEND } from "./accountStyles";

export default function AccountDetailsForm({ user }: { user: AccountUser }) {
  const [state, action, pending] = useActionState(saveDetailsAction, null);
  return (
    <form action={action} className="woocommerce-EditAccountForm edit-account">
      <Notice state={state} />
      <Field look="account" id="account_first_name" name="first_name" label="First name" half="first" defaultValue={user.first_name} autoComplete="given-name" />
      <Field look="account" id="account_last_name" name="last_name" label="Last name" half="last" defaultValue={user.last_name} autoComplete="family-name" />
      <Field look="account" id="account_display_name" name="display_name" label="Display name" defaultValue={user.display_name} hint="This will be how your name will be displayed in the account section and in reviews" />
      <Field look="account" id="account_email" name="email" label="Email address" type="email" defaultValue={user.email} autoComplete="email" />
      <fieldset className={FIELDSET}>
        <legend className={LEGEND}>Password change</legend>
        <Field look="account" id="password_current" name="current_password" label="Current password (leave blank to leave unchanged)" type="password" required={false} autoComplete="current-password" />
        <Field look="account" id="password_1" name="new_password" label="New password (leave blank to leave unchanged)" type="password" required={false} autoComplete="new-password" />
        <Field look="account" id="password_2" name="confirm_password" label="Confirm new password" type="password" required={false} autoComplete="new-password" />
      </fieldset>
      <p><SubmitButton mt="mt-[20px]" account pending={pending} name="save_account_details">Save changes</SubmitButton></p>
    </form>
  );
}
