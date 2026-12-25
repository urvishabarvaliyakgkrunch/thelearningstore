// src/app/brand/[slug]/page/[n]/page.tsx
import { Suspense } from "react";
import ShopRoute from "@/components/shop/ShopRoute";

async function Inner({ params, searchParams }: PageProps<"/brand/[slug]/page/[n]">) {
  const { slug, n } = await params;
  return <ShopRoute segments={null} page={Number(n) || 1} searchParams={searchParams} bodyClass="tax-product_brand" mode={{ brandSlug: slug }} />;
}

export default function Page(props: PageProps<"/brand/[slug]/page/[n]">) {
  return <Suspense><Inner {...props} /></Suspense>;
}
