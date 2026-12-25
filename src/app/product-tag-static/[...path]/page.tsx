// src/app/product-tag-static/[...path]/page.tsx
// STATIC COPY of /product-tag/<slug>/ (and /page/N/) for URLs without a filter (next.config.ts rewrites it here; the address
// does not change). Params only, no searchParams: built once per tag, then served from the CDN.
// Opened directly it redirects to /product-tag/....
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { firstTagSlug, splitTagPath, tagMetadata } from "@/components/shop/tagMeta";

type TagProps = PageProps<"/product-tag-static/[...path]">;

export async function generateStaticParams() {
  return [{ path: [await firstTagSlug()] }];
}

export async function generateMetadata({ params }: TagProps): Promise<Metadata> {
  return tagMetadata((await params).path);
}

async function Inner({ params }: TagProps) {
  const { slug, page } = splitTagPath((await params).path);
  return <ShopRoute segments={null} page={page} searchParams={Promise.resolve({})} bodyClass="tax-product_tag" mode={{ tagSlug: slug }} />;
}

export default function Page(props: TagProps) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Inner {...props} />
    </Suspense>
  );
}
