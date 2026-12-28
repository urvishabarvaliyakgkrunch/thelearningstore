// src/app/shop/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import ShopRoute from "@/components/shop/ShopRoute";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("shop", { alternates: { canonical: "/shop/" } });

export default function Page({ searchParams }: PageProps<"/shop">) {
  return <ShopRoute segments={null} page={1} searchParams={searchParams} bodyClass="woocommerce-shop" />;
}
