// src/components/account/AccountForms.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/app/actions/account";
import Field from "@/components/account/Field";
import Notice from "@/components/account/Notice";
import SubmitButton from "@/components/account/SubmitButton";
import type { FormState } from "@/types/account";
import { COL, COLS, FORM, H2, LOST_LINK, LOST_P, PRIVACY, submitRow } from "./guestStyles";

// Login + Register boxes (guest view of /my-account/). notice: shown above the login form until the visitor submits it
// (e.g. "Your session has ended" after WP refused the old login token)
export default function AccountForms({ privacyHref, notice = null }: { privacyHref: string; notice?: FormState }) {
  const [login, doLogin, loginPending] = useActionState(loginAction, null);
  const [reg, doReg, regPending] = useActionState(registerAction, null);
  return (
    <div className={`u-columns col2-set ${COLS}`} id="customer_login">
      <div className={`u-column1 col-1 ${COL}`}>
        <h2 className={H2}>Login</h2>
        <Notice state={login ?? notice} />
        <form action={doLogin} className={`woocommerce-form woocommerce-form-login login ${FORM}`}>
          <Field look="login" id="username" name="login" label="Username or email address" autoComplete="username" />
          <Field look="login" id="password" label="Password" type="password" autoComplete="current-password" />
          <p className={`form-row ${submitRow("mb-[8px]!")}`}>
            <SubmitButton mt="mt-[12px]" pending={loginPending} name="login" className="woocommerce-form-login__submit">Log in</SubmitButton>
          </p>
          <p className={`woocommerce-LostPassword lost_password ${LOST_P}`}><Link className={LOST_LINK} href="/my-account/lost-password/">Lost your password?</Link></p>
        </form>
      </div>
      <div className={`u-column2 col-2 ${COL}`}>
        <h2 className={H2}>Register</h2>
        <Notice state={reg} />
        <form action={doReg} className={`woocommerce-form woocommerce-form-register register ${FORM}`}>
          <Field look="login" id="reg_username" name="username" label="Username" autoComplete="username" />
          <Field look="login" id="reg_email" name="email" label="Email address" type="email" autoComplete="email" />
          <Field look="login" id="reg_password" name="password" label="Password" type="password" autoComplete="new-password" />
          <div className="woocommerce-privacy-policy-text">
            <p className={PRIVACY}>Your personal data will be used to support your experience throughout this website, to manage access to your account, and for other purposes described in our <Link className="woocommerce-privacy-policy-link" href={privacyHref} target="_blank">privacy policy</Link>.</p>
          </div>
          <p className={`woocommerce-form-row form-row ${submitRow("mb-[16px]!")}`}><SubmitButton mt="mt-[8px]" pending={regPending} name="register" className="woocommerce-form-register__submit">Register</SubmitButton></p>
        </form>
      </div>
    </div>
  );
}
