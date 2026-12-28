// src/types/shop.ts
export type Category = {
  id: number;
  name: string;
  slug: string;
  parent: number;
  count: number;
  description: string;
  image: string | null;
  // Path part of the WP URL, e.g. /product-category/shop-by-category/maths-and-numeracy/
  path: string;
};

export type CategoryNode = Category & { children: CategoryNode[] };

export type ProductImage = { src: string; thumbnail: string; alt: string };

// A visible WooCommerce attribute of a product (the "Additional information" tab): Color: Blue, Green ...
export type ProductAttribute = { name: string; taxonomy: string; terms: { name: string; slug: string }[] };

export type Product = {
  attributes?: ProductAttribute[]; // only the single product page reads them (wpProductView.ts), cards leave it out
  id: number;
  name: string;
  slug: string;
  path: string;
  sku: string;
  upc?: string; // plugin extension tls-meta (WP ACF opencart_product_upc)
  model?: string; // plugin extension tls-meta
  price: number;
  exTax?: number; // price without tax from WooCommerce, minor units
  regularPrice: number;
  onSale: boolean;
  inStock: boolean;
  image: ProductImage | null;
  images: ProductImage[];
  brand: { name: string; path: string } | null;
  categories: { id: number; name: string; path: string }[];
  tags: { name: string; path: string }[]; // WooCommerce product tags (shown as "Tags:" under the gallery)
  shortDescription: string;
  description: string;
  maxQty: number; // most the buyer can add (stock left, or 9999 when stock is not managed): 1 = no quantity box
  reviewCount: number;
  variable: boolean; // has options (size / colour): cannot be added without choosing a variation
};

export type ProductQuery = {
  category?: number;
  brand?: number;
  tag?: number; // product_tag term id
  attrTerm?: { taxonomy: string; id: number }; // one term of a product attribute (pa_color): /color/<slug>/ pages
  // sidebar multi-select (ids, sorted so the cache key is the same for ?brand=a,b and ?brand=b,a)
  brands?: number[];
  // chosen subcategories: replace `category` in the Store API call (category stays for the cache tag)
  categoryIds?: number[];
  search?: string;
  // exact product ids (title-only search result from the TLS Shop plugin)
  include?: number[];
  page?: number;
  perPage?: number;
  orderby?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
};

// failed: WP did not answer (an empty list that must not be cached for long)
export type ProductPage = { items: Product[]; total: number; totalPages: number; failed?: true };

// What the quick view modal needs about one product
export type QuickViewData = {
  id: number;
  name: string;
  path: string;
  image: string | null; // path or url of the big image
  price: number; // minor units
  exTax?: number; // minor units, from WooCommerce
  regularPrice?: number; // minor units; with onSale = crossed-out price + "-44%" badge
  onSale?: boolean;
  inStock: boolean;
  description: string; // HTML from WP shown first (short description when the list came without the long one); the modal loads the long one
  variable?: boolean;
  maxQty?: number; // most the buyer can add (stock); 1 = no quantity box
};

// One choice of a variable product (a WooCommerce variation)
export type VariationRow = {
  id: number;
  label: string;
  group: string; // name of the first attribute, table header
  sku: string;
  price: number; // minor units
  exTax?: number;
  inStock: boolean;
  maxQty: number;
  // attributes the variation leaves open ("any"): the buyer picks one when adding
  open: { attribute: string; options: { slug: string; name: string }[] }[];
  auto: { attribute: string; value: string }[]; // open attribute with a single term: sent without asking
};

// What the cart needs to add a variation
export type VariationPick = { id: number; quantity: number; variation: { attribute: string; value: string }[] };
