// src/lib/checkoutForm.ts
// Form values <-> Store API addresses, and the checks done in the browser (WooCommerce checks again).
import type { StoreAddressInput } from "@/types/cart";
import type { AddressForm, CheckoutConfig, CheckoutForm, FieldErrors } from "@/types/checkout";

const blank = (country: string): AddressForm => ({ first_name: "", last_name: "", company: "", address_1: "", address_2: "", city: "", state: "", postcode: "", country });

export function initialForm(config: CheckoutConfig): CheckoutForm {
  const country = config.countries.find((c) => c.code === "IE")?.code ?? config.countries[0]?.code ?? config.default_country;
  return { billing: { ...blank(country), email: "", phone: "" }, shipping: blank(country), shipToDifferent: false, notes: "", payment: config.methods[0]?.id ?? "", terms: false };
}

// Without "ship to a different address" the goods go to the billing address
export function storeAddresses(f: CheckoutForm): { billing: StoreAddressInput; shipping: StoreAddressInput } {
  const { email, phone, ...bill } = f.billing;
  const ship = f.shipToDifferent ? f.shipping : bill;
  return { billing: { ...bill, email: email.trim(), phone: phone.trim() }, shipping: { ...ship, phone: phone.trim() } };
}

const REQUIRED = [["first_name", "First name"], ["last_name", "Last name"], ["address_1", "Street address"], ["city", "Town / City"]] as const;

export function validate(f: CheckoutForm, config: CheckoutConfig, needsShipping: boolean): FieldErrors {
  const errors: FieldErrors = {};
  const check = (prefix: "billing" | "shipping", a: AddressForm) => {
    for (const [k, label] of REQUIRED) if (!a[k].trim()) errors[`${prefix}_${k}`] = `${label} is a required field.`;
    const states = config.countries.find((c) => c.code === a.country)?.states;
    if (states && !a.state) errors[`${prefix}_state`] = "County is a required field.";
    if (!a.postcode.trim()) errors[`${prefix}_postcode`] = "Eircode / postcode is a required field.";
  };
  check("billing", f.billing);
  if (needsShipping && f.shipToDifferent) check("shipping", f.shipping);
  if (!/^\S+@\S+\.\S+$/.test(f.billing.email.trim())) errors.billing_email = "Please enter a valid email address.";
  if (!f.payment) errors.payment = "Please choose a payment method.";
  if (config.terms && !f.terms) errors.terms = "Please read and accept the terms and conditions.";
  return errors;
}
