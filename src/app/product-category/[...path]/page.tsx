// src/app/product-category/[...path]/page.tsx
// Per-request copy: only reached when the URL has a filter (?orderby=, ?brand= ...). A plain URL is rewritten to
// /product-category-static/ (next.config.ts), which the CDN serves without a function call.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { categoryMetadata, splitCategoryPath } from "@/components/shop/categoryMeta";

// Title = WP category name (page 2+ adds "Page N")
export async function generateMetadata({ params }: PageProps<"/product-category/[...path]">): Promise<Metadata> {
  return categoryMetadata((await params).path);
}

// /product-category/a/b/ and /product-category/a/b/page/2/
async function Inner({ params, searchParams }: PageProps<"/product-category/[...path]">) {
  const { segments, page } = splitCategoryPath((await params).path);
  return <ShopRoute segments={segments} page={page} searchParams={searchParams} bodyClass="tax-product_cat" />;
}

export default function Page(props: PageProps<"/product-category/[...path]">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Inner {...props} />
    </Suspense>
  );
}
