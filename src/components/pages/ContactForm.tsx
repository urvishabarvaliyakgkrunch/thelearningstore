// src/components/pages/ContactForm.tsx
"use client";

import { useState, type ReactNode } from "react";
import { checkEmail, checkRequired, FORM_ERROR, type Errors } from "@/lib/formValidation";

const Field = ({ label, error, children }: { label: string; error?: string; children: ReactNode }) => (
  <div className="form-group">
    <div className="form-label"><p><label>{label} <span>*</span></label></p></div>
    <div className="form-field">
      <p>
        <span className="wpcf7-form-control-wrap">
          {children}
          {error && <span className="wpcf7-not-valid-tip" aria-hidden="true">{error}</span>}
        </span>
      </p>
    </div>
  </div>
);

// Same markup + messages as the CF7 contact form. Sending is wired when the WP endpoint is decided.
export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const invalid = Object.values(errors).some(Boolean);
  const cls = (name: string, extra: string) => `wpcf7-form-control ${extra}${errors[name] ? " wpcf7-not-valid" : ""}`;

  return (
    <div className="wpcf7">
      <form
        className={`wpcf7-form ${invalid ? "invalid" : "init"}`}
        aria-label="Contact form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          setErrors({
            "your-name": checkRequired(String(d.get("your-name") ?? "")),
            "your-email": checkEmail(String(d.get("your-email") ?? "")),
            "your-message": checkRequired(String(d.get("your-message") ?? "")),
          });
        }}
      >
        <div className="custom-contact-form">
          <Field label="Your Name" error={errors["your-name"]}>
            <input className={cls("your-name", "wpcf7-text wpcf7-validates-as-required")} type="text" name="your-name" size={40} maxLength={400} placeholder="Your Name" aria-required="true" aria-invalid={!!errors["your-name"]} />
          </Field>
          <Field label="Your Email" error={errors["your-email"]}>
            <input className={cls("your-email", "wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email")} type="email" name="your-email" size={40} maxLength={400} placeholder="Your Email" aria-required="true" aria-invalid={!!errors["your-email"]} />
          </Field>
          <Field label="Message" error={errors["your-message"]}>
            <textarea className={cls("your-message", "wpcf7-textarea wpcf7-validates-as-required")} name="your-message" cols={40} rows={10} maxLength={2000} placeholder="Message" aria-required="true" aria-invalid={!!errors["your-message"]} />
          </Field>
          <p><input className="wpcf7-form-control wpcf7-submit has-spinner" type="submit" value="SUBMIT" /></p>
        </div>
        <div className="wpcf7-response-output" aria-hidden={!invalid}>{invalid ? FORM_ERROR : ""}</div>
      </form>
    </div>
  );
}
