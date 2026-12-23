// src/lib/wc.ts
// WooCommerce Store API reads (public). Every read is cached; a failed read returns a fallback and is retried soon.
import { cacheLife, cacheTag } from "next/cache";
import { CATEGORIES_TAG, PRODUCTS_TAG, categoryTag, productTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpFetch } from "@/lib/wpFetch";
import type { Category, Product, ProductImage, ProductPage, ProductQuery } from "@/types/shop";

const API = `${process.env.WP_URL ?? ""}/wp-json/wc/store/v1`;

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Store API JSON, narrowed in the mappers below

const pathOf = (url: string) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

const mapImage = (i: Raw): ProductImage => ({ src: i.src, thumbnail: i.thumbnail || i.src, alt: i.alt || "" });

const mapProduct = (p: Raw): Product => ({
  id: p.id,
  name: decode(p.name),
  slug: p.slug,
  path: pathOf(p.permalink),
  sku: p.sku || "",
  price: Number(p.prices?.price ?? 0),
  regularPrice: Number(p.prices?.regular_price ?? 0),
  onSale: !!p.on_sale,
  inStock: !!p.is_in_stock,
  image: p.images?.[0] ? mapImage(p.images[0]) : null,
  images: (p.images ?? []).map(mapImage),
  brand: p.brands?.[0] ? { name: decode(p.brands[0].name), path: pathOf(p.brands[0].link) } : null,
  categories: (p.categories ?? []).map((c: Raw) => ({ id: c.id, name: decode(c.name), path: pathOf(c.link) })),
  shortDescription: p.short_description ?? "",
  description: p.description ?? "",
  reviewCount: p.review_count ?? 0,
});

async function get(path: string) {
  const res = await wpFetch(`${API}${path}`, { deadlineMs: 40_000, timeoutMs: 20_000 });
  if (!res.ok) throw new Error(`Store API ${res.status}`);
  return res;
}

export async function getCategories(): Promise<Category[]> {
  "use cache: remote";
  cacheTag(CATEGORIES_TAG);
  try {
    const out: Category[] = [];
    for (let page = 1; page <= 5; page++) {
      const res = await get(`/products/categories?per_page=100&page=${page}`);
      const rows: Raw[] = await res.json();
      for (const c of rows) {
        out.push({ id: c.id, name: decode(c.name), slug: c.slug, parent: c.parent, count: c.count, description: c.description ?? "", image: c.image?.src ?? null, path: pathOf(c.permalink) });
      }
      if (page >= Number(res.headers.get("x-wp-totalpages") ?? 1)) break;
    }
    cacheLife("hours");
    return out;
  } catch {
    cacheLife("failed");
    return [];
  }
}

const ORDER: Record<string, string> = {
  menu_order: "orderby=menu_order&order=asc",
  title: "orderby=title&order=asc",
  "title-desc": "orderby=title&order=desc",
  price: "orderby=price&order=asc",
  "price-desc": "orderby=price&order=desc",
  rating: "orderby=rating&order=desc",
  "rating-asc": "orderby=rating&order=asc",
  model: "orderby=sku&order=asc",
  "model-desc": "orderby=sku&order=desc",
};

export async function getProducts(q: ProductQuery): Promise<ProductPage> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG);
  if (q.category) cacheTag(categoryTag(q.category));
  const params = [`per_page=${q.perPage ?? 50}`, `page=${q.page ?? 1}`, ORDER[q.orderby ?? ""] ?? ORDER.menu_order];
  if (q.category) params.push(`category=${q.category}`);
  if (q.minPrice) params.push(`min_price=${q.minPrice * 100}`);
  if (q.maxPrice) params.push(`max_price=${q.maxPrice * 100}`);
  if (q.inStock) params.push("stock_status[]=instock");
  try {
    const res = await get(`/products?${params.join("&")}`);
    const rows: Raw[] = await res.json();
    cacheLife("hours");
    return { items: rows.map(mapProduct), total: Number(res.headers.get("x-wp-total") ?? rows.length), totalPages: Number(res.headers.get("x-wp-totalpages") ?? 1) };
  } catch {
    cacheLife("failed");
    return { items: [], total: 0, totalPages: 0 };
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, productTag(slug));
  try {
    const res = await get(`/products?slug=${encodeURIComponent(slug)}`);
    const rows: Raw[] = await res.json();
    cacheLife("hours");
    return rows[0] ? mapProduct(rows[0]) : null;
  } catch {
    cacheLife("failed");
    return null;
  }
}
