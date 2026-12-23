// src/app/shop/page/[n]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopRoute from "@/components/shop/ShopRoute";

export const metadata: Metadata = { title: "Shop" };

async function Inner({ params, searchParams }: PageProps<"/shop/page/[n]">) {
  const { n } = await params;
  return <ShopRoute segments={null} page={Number(n) || 1} searchParams={searchParams} bodyClass="woocommerce-shop" />;
}

export default function Page(props: PageProps<"/shop/page/[n]">) {
  return (
    <Suspense>
      <Inner {...props} />
    </Suspense>
  );
}
