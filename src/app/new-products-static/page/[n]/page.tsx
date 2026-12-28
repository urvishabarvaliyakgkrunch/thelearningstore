// src/app/new-products-static/page/[n]/page.tsx
// STATIC COPY of /new-products/page/N/ for URLs without a filter (see ../../page.tsx). Params only, no searchParams.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { shopMetadata } from "@/components/shop/categoryMeta";

// Cache Components needs at least one path at build; the other page numbers are built on their first visit
export function generateStaticParams() {
  return [{ n: "2" }];
}

// title from the page's own shop-view call (no separate GraphQL read)
export async function generateMetadata({ params }: PageProps<"/new-products-static/page/[n]">): Promise<Metadata> {
  return shopMetadata("new-products", Number((await params).n) || 1);
}

async function Inner({ params }: PageProps<"/new-products-static/page/[n]">) {
  return <ShopRoute segments={null} page={Number((await params).n) || 1} searchParams={Promise.resolve({})} bodyClass="woocommerce-shop" mode={{ newest: true }} />;
}

export default function Page(props: PageProps<"/new-products-static/page/[n]">) {
  return <Suspense fallback={<ShopSkeleton />}><Inner {...props} /></Suspense>;
}
