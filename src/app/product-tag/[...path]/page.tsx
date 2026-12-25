// src/app/product-tag/[...path]/page.tsx
// /product-tag/<slug>/ and /product-tag/<slug>/page/2/ : products with one tag (the "Tags:" links on a product page)
// Per-request copy: only reached when the URL has a filter. A plain URL is rewritten to /product-tag-static/ (next.config.ts).
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { splitTagPath, tagMetadata } from "@/components/shop/tagMeta";

type TagProps = { params: Promise<{ path: string[] }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ params }: TagProps): Promise<Metadata> {
  return tagMetadata((await params).path);
}

async function Inner({ params, searchParams }: TagProps) {
  const { slug, page } = splitTagPath((await params).path);
  return <ShopRoute segments={null} page={page} searchParams={searchParams} bodyClass="tax-product_tag" mode={{ tagSlug: slug }} />;
}

export default function Page(props: TagProps) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Inner {...props} />
    </Suspense>
  );
}
