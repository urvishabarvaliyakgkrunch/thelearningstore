// src/components/account/Field.tsx
"use client";

import { useState } from "react";
import { eye, HINT, inputClass, label as labelClass, passwordWrap, REQUIRED, row, type Look } from "./guestStyles";

type Props = { id: string; name?: string; label: string; type?: string; autoComplete?: string; required?: boolean; defaultValue?: string; half?: "first" | "last"; hint?: string; placeholder?: string; hideLabel?: boolean; optionalText?: boolean; look?: Look }; // look = guest (login / lost password) classes; none = logged-in form (styles/account.css)

// Woo form-row markup so the copied account CSS applies; password gets the show/hide eye
export default function Field({ id, name = id, label, type = "text", autoComplete, required = true, defaultValue, half, hint, placeholder, hideLabel, optionalText, look }: Props) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const input = (
    <input type={isPassword && shown ? "text" : type} className={`woocommerce-Input woocommerce-Input--text input-text${look ? ` ${inputClass(look, isPassword)}` : ""}`} name={name} id={id} autoComplete={autoComplete} required={required} defaultValue={defaultValue} placeholder={placeholder} />
  );
  return (
    <p className={`woocommerce-form-row woocommerce-form-row--${half ?? "wide"} form-row form-row-${half ?? "wide"}${look ? ` ${row(look)}` : ""}`}>
      <label htmlFor={id} className={`${hideLabel ? "screen-reader-text" : ""}${look ? ` ${labelClass(look)}` : ""}`.trim() || undefined}>{label}{required ? <>&nbsp;<span className={`required${look ? ` ${REQUIRED}` : ""}`} aria-hidden="true">*</span></> : optionalText ? <>&nbsp;<span className="optional">(optional)</span></> : null}</label>
      {isPassword ? (
        <span className={`password-input${look ? ` ${passwordWrap(look)}` : ""}`}>
          {input}
          <button type="button" className={`show-password-input${look ? ` ${eye(look)}` : ""}`} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} onClick={() => setShown((s) => !s)}>
            <i className={`fa-solid ${shown ? "fa-eye" : "fa-eye-slash"}`} aria-hidden="true" />
          </button>
        </span>
      ) : input}
      {hint ? <span className={`kg-field-hint${look === "account" ? ` ${HINT}` : ""}`} id={`${id}_description`}><em>{hint}</em></span> : null}
    </p>
  );
}
