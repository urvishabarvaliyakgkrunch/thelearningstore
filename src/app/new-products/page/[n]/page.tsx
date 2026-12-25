// src/app/new-products/page/[n]/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("new-products");

async function Inner({ params, searchParams }: PageProps<"/new-products/page/[n]">) {
  return <ShopRoute segments={null} page={Number((await params).n) || 1} searchParams={searchParams} bodyClass="woocommerce-shop" mode={{ newest: true }} />;
}

export default function Page(props: PageProps<"/new-products/page/[n]">) {
  return <Suspense fallback={<ShopSkeleton />}><Inner {...props} /></Suspense>;
}
