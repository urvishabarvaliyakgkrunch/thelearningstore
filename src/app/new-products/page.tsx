// src/app/new-products/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import ShopRoute from "@/components/shop/ShopRoute";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("new-products", { alternates: { canonical: "/new-products/" } });

// WP page is empty; here it lists the newest products
export default function Page({ searchParams }: PageProps<"/new-products">) {
  return <ShopRoute segments={null} page={1} searchParams={searchParams} bodyClass="woocommerce-shop" mode={{ newest: true }} />;
}
