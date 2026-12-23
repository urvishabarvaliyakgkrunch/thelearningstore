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

export type Product = {
  id: number;
  name: string;
  slug: string;
  path: string;
  sku: string;
  price: number;
  regularPrice: number;
  onSale: boolean;
  inStock: boolean;
  image: ProductImage | null;
  images: ProductImage[];
  brand: { name: string; path: string } | null;
  categories: { id: number; name: string; path: string }[];
  shortDescription: string;
  description: string;
  reviewCount: number;
};

export type ProductQuery = {
  category?: number;
  page?: number;
  perPage?: number;
  orderby?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
};

export type ProductPage = { items: Product[]; total: number; totalPages: number };

// What the quick view modal needs about one product
export type QuickViewData = {
  id: number;
  name: string;
  path: string;
  image: string | null; // path or url of the big image
  price: number; // minor units
  inStock: boolean;
  description: string; // short description HTML from WP
};
