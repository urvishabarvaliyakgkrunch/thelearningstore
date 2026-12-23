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
  lineTotal: number; // minor units
};

export type Cart = {
  items: CartItem[];
  count: number;
  coupons: { code: string; discount: number }[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  needsShipping: boolean;
};
