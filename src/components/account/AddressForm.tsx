// src/components/account/AddressForm.tsx
"use client";

import { useActionState, useState } from "react";
import { saveAddressAction } from "@/app/actions/account";
import Field from "@/components/account/Field";
import Notice from "@/components/account/Notice";
import SearchSelect from "@/components/cart/SearchSelect";
import SubmitButton from "@/components/account/SubmitButton";
import type { Address, AddressType } from "@/types/account";
import type { CheckoutCountry } from "@/types/checkout";

const labels = (country: string) => ({
  state: country === "IE" || country === "GB" ? "County" : "State",
  postcode: country === "IE" ? "Eircode" : country === "GB" ? "Postcode" : "ZIP Code",
});

// Same fields as the WooCommerce edit-address page: country first, county list follows the country
export default function AddressForm({ type, address, countries, defaultCountry = "" }: { type: AddressType; address: Address; countries: CheckoutCountry[]; defaultCountry?: string }) {
  const [formState, action, pending] = useActionState(saveAddressAction, null);
  const v = (k: string) => address[k] ?? "";
  const billing = type === "billing";
  // Saved country can be a code (IE) or a name (Ireland); empty -> shop default country, like WooCommerce
  const saved = v("country").trim().toLowerCase();
  const found = countries.find((c) => c.code.toLowerCase() === saved || c.name.toLowerCase() === saved);
  const [country, setCountry] = useState(found?.code ?? (countries.some((c) => c.code === defaultCountry) ? defaultCountry : ""));
  // Saved county can be a code (CK) or a name (Cork)
  const [state, setState] = useState(() => {
    const raw = v("state").trim().toLowerCase();
    const list = countries.find((c) => c.code === (found?.code ?? defaultCountry))?.states;
    if (!list) return v("state");
    return Object.entries(list).find(([code, name]) => code.toLowerCase() === raw || name.toLowerCase() === raw)?.[0] ?? v("state");
  });
  const states = countries.find((c) => c.code === country)?.states ?? null;
  const [missing, setMissing] = useState(false);
  const lab = labels(country);
  const req = <span className="required" aria-hidden="true">*</span>;
  return (
    <form action={action} onSubmit={(e) => { if (!country || (states && !state)) { e.preventDefault(); setMissing(true); } }}>
      <input type="hidden" name="type" value={type} />
      <Notice state={formState} />
      <div className="woocommerce-address-fields__field-wrapper">
        <Field id={`${type}_first_name`} name="first_name" label="First name" half="first" defaultValue={v("first_name")} autoComplete="given-name" />
        <Field id={`${type}_last_name`} name="last_name" label="Last name" half="last" defaultValue={v("last_name")} autoComplete="family-name" />
        <div className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
          <label htmlFor={`${type}_country`}>Country / Region&nbsp;{req}</label>
          <span className="kg-ss-wrap">
            <input type="hidden" name="country" value={country} />
            <SearchSelect label="Country / Region" value={country} placeholder="Select a country / region…" options={countries.map((c) => ({ value: c.code, label: c.name }))} onChange={(v) => { setCountry(v); setState(""); setMissing(false); }} />
          </span>
        </div>
        <Field id={`${type}_address_1`} name="address_1" label="Street address" placeholder="House number and street name" defaultValue={v("address_1")} autoComplete="address-line1" />
        <Field id={`${type}_address_2`} name="address_2" label="Apartment, suite, unit, etc." hideLabel placeholder="Apartment, suite, unit, etc. (optional)" required={false} defaultValue={v("address_2")} autoComplete="address-line2" />
        <Field id={`${type}_city`} name="city" label="Town / City" defaultValue={v("city")} autoComplete="address-level2" />
        <div className="woocommerce-form-row woocommerce-form-row--wide form-row form-row-wide">
          <label htmlFor={`${type}_state`}>{lab.state}&nbsp;{req}</label>
          {states || !country ? (
            <span className="kg-ss-wrap">
              <input type="hidden" name="state" value={state} />
              <SearchSelect label={lab.state} value={states?.[state] ? state : ""} placeholder="Select an option…" options={Object.entries(states ?? {}).map(([code, name]) => ({ value: code, label: name }))} onChange={(v) => { setState(v); setMissing(false); }} />
            </span>
          ) : (
            <input type="text" className="woocommerce-Input woocommerce-Input--text input-text" id={`${type}_state`} name="state" required value={state} onChange={(e) => setState(e.target.value)} autoComplete="address-level1" />
          )}
        </div>
        <Field id={`${type}_postcode`} name="postcode" label={lab.postcode} defaultValue={v("postcode")} autoComplete="postal-code" />
        {billing ? <Field id="billing_phone" name="phone" label="Phone" type="tel" required={false} optionalText defaultValue={v("phone")} autoComplete="tel" /> : null}
        {billing ? <Field id="billing_email" name="email" label="Email address" type="email" defaultValue={v("email")} autoComplete="email" /> : null}
      </div>
      {missing ? <ul className="woocommerce-error" role="alert"><li>{!country ? "Country / Region is a required field." : `${lab.state} is a required field.`}</li></ul> : null}
      <p><SubmitButton pending={pending} name="save_address">Save address</SubmitButton></p>
    </form>
  );
}
