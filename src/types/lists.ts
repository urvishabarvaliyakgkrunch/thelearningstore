// src/types/lists.ts
// One product as shown on the wishlist / compare pages and the compare dock
export type ListProduct = {
  id: number;
  name: string;
  path: string;
  image: string | null;
  price: number; // minor units
  inStock: boolean;
  sku: string;
  maxQty: number;
  variable: boolean; // needs a choice: link to the product page instead of adding
  description: string; // plain text
  weight: string;
  dimensions: string;
  brand: string;
  extra: string; // other attributes, "Name: value, ..."
};
