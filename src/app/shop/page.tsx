// src/app/shop/page.tsx
import type { Metadata } from "next";
import ShopRoute from "@/components/shop/ShopRoute";

export const metadata: Metadata = { title: "Shop" };

export default function Page({ searchParams }: PageProps<"/shop">) {
  return <ShopRoute segments={null} page={1} searchParams={searchParams} bodyClass="woocommerce-shop" />;
}
