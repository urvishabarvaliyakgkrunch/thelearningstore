// src/components/account/AccountForms.tsx
"use client";

import Link from "next/link";
import { useState } from "react";

const Field = ({ id, label, type = "text", autoComplete }: { id: string; label: string; type?: string; autoComplete: string }) => {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const input = (
    <input type={isPassword && shown ? "text" : type} className="woocommerce-Input woocommerce-Input--text input-text" name={id} id={id} autoComplete={autoComplete} required />
  );
  return (
    <p className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
      <label htmlFor={id}>{label}&nbsp;<span className="required" aria-hidden="true">*</span></label>
      {isPassword ? (
        <span className="password-input">
          {input}
          <button type="button" className="show-password-input" aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} onClick={() => setShown((s) => !s)}>
            <i className={`fa-solid ${shown ? "fa-eye" : "fa-eye-slash"}`} aria-hidden="true" />
          </button>
        </span>
      ) : (
        input
      )}
    </p>
  );
};

// Login + Register boxes. UI only: signing in needs a WP auth endpoint (decision pending)
export default function AccountForms({ privacyHref }: { privacyHref: string }) {
  return (
    <div className="u-columns col2-set" id="customer_login">
      <div className="u-column1 col-1">
        <h2>Login</h2>
        <form className="woocommerce-form woocommerce-form-login login" onSubmit={(e) => e.preventDefault()}>
          <Field id="username" label="Username or email address" autoComplete="username" />
          <Field id="password" label="Password" type="password" autoComplete="current-password" />
          <p className="form-row">
            <label className="woocommerce-form__label woocommerce-form__label-for-checkbox woocommerce-form-login__rememberme">
              <input className="woocommerce-form__input woocommerce-form__input-checkbox" name="rememberme" type="checkbox" id="rememberme" /> <span>Remember me</span>
            </label>
            <button type="submit" className="woocommerce-button button woocommerce-form-login__submit" name="login">Log in</button>
          </p>
          <p className="woocommerce-LostPassword lost_password"><Link href="/my-account/lost-password/">Lost your password?</Link></p>
        </form>
      </div>
      <div className="u-column2 col-2">
        <h2>Register</h2>
        <form className="woocommerce-form woocommerce-form-register register" onSubmit={(e) => e.preventDefault()}>
          <Field id="reg_username" label="Username" autoComplete="username" />
          <Field id="reg_email" label="Email address" type="email" autoComplete="email" />
          <Field id="reg_password" label="Password" type="password" autoComplete="new-password" />
          <div className="woocommerce-privacy-policy-text">
            <p>Your personal data will be used to support your experience throughout this website, to manage access to your account, and for other purposes described in our <Link className="woocommerce-privacy-policy-link" href={privacyHref} target="_blank">privacy policy</Link>.</p>
          </div>
          <p className="woocommerce-form-row form-row">
            <button type="submit" className="woocommerce-Button woocommerce-button button woocommerce-form-register__submit" name="register">Register</button>
          </p>
        </form>
      </div>
    </div>
  );
}
