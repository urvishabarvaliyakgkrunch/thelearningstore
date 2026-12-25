// src/lib/emptyCart.ts
// A brand-new guest (no cart token, not logged in) can only have an empty cart, so the cart route answers with this
// (Store API shape) instead of asking WordPress: no slow first call on the first page of every visit.
const zero = "0";
const address = { first_name: "", last_name: "", company: "", address_1: "", address_2: "", city: "", state: "", postcode: "", country: "" };

export const EMPTY_STORE_CART = {
  items: [],
  fees: [],
  items_count: 0,
  items_weight: 0,
  needs_shipping: false,
  needs_payment: false,
  has_calculated_shipping: false,
  shipping_address: address,
  billing_address: { ...address, phone: "", email: "" },
  shipping_rates: [],
  coupons: [],
  extensions: {},
  totals: {
    currency_code: "EUR",
    currency_symbol: "€",
    currency_minor_unit: 2,
    currency_decimal_separator: ".",
    currency_thousand_separator: ",",
    currency_prefix: "€",
    currency_suffix: "",
    total_items: zero,
    total_items_tax: zero,
    total_fees: zero,
    total_fees_tax: zero,
    total_discount: zero,
    total_discount_tax: zero,
    total_shipping: zero,
    total_shipping_tax: zero,
    total_price: zero,
    total_tax: zero,
    tax_lines: [],
  },
  errors: [],
};
