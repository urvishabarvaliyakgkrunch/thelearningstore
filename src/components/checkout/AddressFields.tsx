// src/components/checkout/AddressFields.tsx
import type { AddressForm, CheckoutConfig, FieldErrors } from "@/types/checkout";
import SearchSelect from "@/components/cart/SearchSelect";
import { FIELD_WRAP, INPUT } from "./checkoutStyles";
import Row from "./Row";

type Props = {
  prefix: "billing" | "shipping";
  value: AddressForm & { email?: string; phone?: string };
  config: CheckoutConfig;
  errors: FieldErrors;
  onChange: (field: string, value: string) => void;
  contact?: boolean; // email + phone (billing only)
};

export default function AddressFields({ prefix, value, config, errors, onChange, contact }: Props) {
  const id = (k: string) => `${prefix}_${k}`;
  const country = config.countries.find((c) => c.code === value.country);
  const input = (k: keyof AddressForm | "email" | "phone", auto: string, type = "text", placeholder?: string) => (
    <input type={type} className={`input-text ${INPUT}`} id={id(k)} name={id(k)} autoComplete={`${prefix} ${auto}`} placeholder={placeholder} value={(value[k as keyof typeof value] as string) ?? ""} onChange={(e) => onChange(k, e.target.value)} />
  );
  const err = (k: string) => errors[id(k)];
  return (
    <div className={`woocommerce-billing-fields__field-wrapper ${FIELD_WRAP}`}>
      <Row id={id("first_name")} label="First name" half="first" error={err("first_name")}>{input("first_name", "given-name")}</Row>
      <Row id={id("last_name")} label="Last name" half="last" error={err("last_name")}>{input("last_name", "family-name")}</Row>
      <Row id={id("country")} label="Country / Region">
        <SearchSelect checkout label="Country / Region" value={value.country} options={config.countries.map((c) => ({ value: c.code, label: c.name }))} onChange={(v) => { onChange("country", v); onChange("state", ""); }} />
      </Row>
      <Row id={id("address_1")} label="Street address" error={err("address_1")}>{input("address_1", "address-line1", "text", "House number and street name")}</Row>
      <Row id={id("address_2")} label="Apartment, suite, unit, etc." required={false} hideLabel>{input("address_2", "address-line2", "text", "Apartment, suite, unit, etc. (optional)")}</Row>
      <Row id={id("city")} label="Town / City" error={err("city")}>{input("city", "address-level2")}</Row>
      <Row id={id("state")} label="County" required={!!country?.states} error={err("state")}>
        {country?.states ? (
          <SearchSelect checkout label="County" value={value.state} placeholder="Select a county…" options={Object.entries(country.states).map(([code, name]) => ({ value: code, label: name }))} onChange={(v) => onChange("state", v)} />
        ) : input("state", "address-level1")}
      </Row>
      <Row id={id("postcode")} label="Eircode" error={err("postcode")}>{input("postcode", "postal-code")}</Row>
      {contact ? <Row id={id("phone")} label="Phone" required={false} optionalText error={err("phone")}>{input("phone", "tel", "tel")}</Row> : null}
      {contact ? <Row id={id("email")} label="Email address" error={err("email")}>{input("email", "email", "email")}</Row> : null}
    </div>
  );
}
