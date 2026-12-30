// src/components/checkout/Row.tsx
// Woo form-row markup (so the copied checkout CSS applies) + the field error under the input
import type { ReactNode } from "react";
import { FIELD_ERROR, LABEL, OPTIONAL, REQUIRED, rowClass, WRAP } from "./checkoutStyles";

type Props = {
  id: string; label: string; required?: boolean; half?: "first" | "last"; error?: string; children: ReactNode;
  hideLabel?: boolean; // label only for screen readers (the placeholder says it, like WP "Apartment, suite...")
  optionalText?: boolean; // show "(optional)" after the label (WP does this for Phone)
};

export default function Row({ id, label, required = true, half, error, children, hideLabel = false, optionalText = false }: Props) {
  const cls = `form-row form-row-${half ?? "wide"}${required ? " validate-required" : ""}${error ? " woocommerce-invalid" : ""} ${rowClass(half, !!error)}`;
  return (
    <div className={cls} id={`${id}_field`}>
      <label htmlFor={id} className={`${hideLabel ? "screen-reader-text " : ""}${LABEL}`}>
        {label} {required ? <abbr className={`required ${REQUIRED}`} title="required">*</abbr> : optionalText ? <span className={`optional ${OPTIONAL}`}>(optional)</span> : null}
      </label>
      <span className={`woocommerce-input-wrapper ${WRAP}`}>{children}</span>
      {error ? <span className={`tls-field-error ${FIELD_ERROR}`} role="alert">{error}</span> : null}
    </div>
  );
}
