// src/types/cart.ts
export type CartItem = {
  key: string;
  id: number;
  name: string;
  path: string;
  sku: string;
  image: string | null;
  quantity: number;
  min: number;
  max: number;
  price: number; // unit price, minor units
  lineTotal: number; // minor units, after discounts
  lineSubtotal: number; // minor units, before coupons (checkout order table shows this)
  variation: { attribute: string; value: string }[]; // chosen options of a variation (empty for simple products)
};

export type Cart = {
  items: CartItem[];
  count: number;
  coupons: { code: string; discount: number }[];
  // Gift voucher (plugin KG Gift Vouchers) in the cart: amount = what is really taken off, value = face value; minor units
  voucher: { code: string; amount: number; value: number; freeShipping: boolean } | null;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  needsShipping: boolean;
  // Shipping rates WooCommerce offers for the address in the cart (empty until an address is known)
  shippingRates: ShippingRate[];
  shippingPackage: number;
  taxLabel: string; // e.g. "VAT (23%)"
  shipTo: { country: string; state: string; postcode: string; city: string }; // address the rates are for
};

export type ShippingRate = { id: string; name: string; price: number; selected: boolean };

// Store API address (billing has email, both have phone)
export type StoreAddressInput = {
  first_name: string; last_name: string; company: string; address_1: string; address_2: string;
  city: string; state: string; postcode: string; country: string; phone: string; email?: string;
};
