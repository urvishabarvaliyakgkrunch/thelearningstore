// src/components/checkout/Row.tsx
// Woo form-row markup (so the copied checkout CSS applies) + the field error under the input
import type { ReactNode } from "react";

type Props = {
  id: string; label: string; required?: boolean; half?: "first" | "last"; error?: string; children: ReactNode;
  hideLabel?: boolean; // label only for screen readers (the placeholder says it, like WP "Apartment, suite...")
  optionalText?: boolean; // show "(optional)" after the label (WP does this for Phone)
};

export default function Row({ id, label, required = true, half, error, children, hideLabel = false, optionalText = false }: Props) {
  const cls = `form-row form-row-${half ?? "wide"}${required ? " validate-required" : ""}${error ? " woocommerce-invalid" : ""}`;
  return (
    <div className={cls} id={`${id}_field`}>
      <label htmlFor={id} className={hideLabel ? "screen-reader-text" : undefined}>
        {label} {required ? <abbr className="required" title="required">*</abbr> : optionalText ? <span className="optional">(optional)</span> : null}
      </label>
      <span className="woocommerce-input-wrapper">{children}</span>
      {error ? <span className="tls-field-error" role="alert">{error}</span> : null}
    </div>
  );
}
