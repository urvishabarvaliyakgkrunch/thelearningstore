// src/app/shop/page/[n]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { pageMetadata } from "@/lib/wpPageTitle";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("shop");

async function Inner({ params, searchParams }: PageProps<"/shop/page/[n]">) {
  const { n } = await params;
  return <ShopRoute segments={null} page={Number(n) || 1} searchParams={searchParams} bodyClass="woocommerce-shop" />;
}

export default function Page(props: PageProps<"/shop/page/[n]">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Inner {...props} />
    </Suspense>
  );
}
