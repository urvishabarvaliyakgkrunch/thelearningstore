// src/types/account.ts
export type Address = Record<string, string>;
export type AccountUser = {
  id: number; username: string; email: string; first_name: string; last_name: string; display_name: string;
  billing: Address; shipping: Address; orders_count: number;
  features?: { downloads: boolean }; // which extra account pages WooCommerce offers this customer
};
export type OrderRow = { id: number; number: string; status: string; status_label: string; date: string; total: string; item_count: number };
export type OrderLine = { name: string; qty: number; product_id: number; slug: string; total: string };
export type OrderFull = OrderRow & {
  items: OrderLine[]; totals: { label: string; value: string }[]; payment_method: string; note: string; billing: Address; shipping: Address;
};
export type FormState = { error?: string; ok?: string } | null;
export type AddressType = "billing" | "shipping";
export type DownloadRow = { product_id: number; product_name: string; download_name: string; url: string; remaining: string; expires: string; order_id: number };
