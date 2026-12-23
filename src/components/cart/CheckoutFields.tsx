// src/components/cart/CheckoutFields.tsx
// Woo form-row markup (so the copied CSS applies)
import type { ReactNode } from "react";

type RowProps = { name: string; label: string; required?: boolean; width?: "first" | "last" | "wide"; type?: string; children?: ReactNode; autoComplete?: string };

export function Row({ name, label, required, width = "wide", type = "text", children, autoComplete }: RowProps) {
  const id = `billing_${name}`;
  return (
    <p className={`form-row form-row-${width}${required ? " validate-required" : ""}`} id={`${id}_field`}>
      <label htmlFor={id}>
        {label} {required ? <abbr className="required" title="required">*</abbr> : <span className="optional">(optional)</span>}
      </label>
      <span className="woocommerce-input-wrapper">
        {children ?? <input type={type} className="input-text" name={id} id={id} required={required} autoComplete={autoComplete} />}
      </span>
    </p>
  );
}

export function BillingFields() {
  return (
    <div className="woocommerce-billing-fields">
      <h3>Billing details</h3>
      <div className="woocommerce-billing-fields__field-wrapper">
        <Row name="first_name" label="First name" required width="first" autoComplete="given-name" />
        <Row name="last_name" label="Last name" required width="last" autoComplete="family-name" />
        <Row name="company" label="Company name" />
        <Row name="country" label="Country / Region" required>
          <strong>Ireland</strong>
        </Row>
        <Row name="address_1" label="Street address" required autoComplete="address-line1" />
        <Row name="address_2" label="Apartment, suite, unit, etc." autoComplete="address-line2" />
        <Row name="city" label="Town / City" required autoComplete="address-level2" />
        <Row name="state" label="County" required autoComplete="address-level1" />
        <Row name="postcode" label="Eircode" autoComplete="postal-code" />
        <Row name="phone" label="Phone" required type="tel" autoComplete="tel" />
        <Row name="email" label="Email address" required type="email" autoComplete="email" />
      </div>
    </div>
  );
}

export function NotesField() {
  return (
    <div className="woocommerce-additional-fields">
      <div className="woocommerce-additional-fields__field-wrapper">
        <p className="form-row notes" id="order_comments_field">
          <label htmlFor="order_comments">Order notes <span className="optional">(optional)</span></label>
          <span className="woocommerce-input-wrapper">
            <textarea name="order_comments" className="input-text" id="order_comments" placeholder="Notes about your order, e.g. special notes for delivery." rows={2} cols={5} />
          </span>
        </p>
      </div>
    </div>
  );
}
