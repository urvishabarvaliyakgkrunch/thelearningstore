// src/app/product-category-static/[...path]/page.tsx
// STATIC COPY of /product-category/<path>/ (and /page/N/) for URLs without a filter. next.config.ts rewrites the plain
// URL here (the visitor's address does not change). It reads params only (no searchParams, no cookies), so each
// category is rendered ONCE on its first visit and then served from the CDN/ISR cache: no function call per visit.
// Opened directly, /product-category-static/... redirects to the real URL (next.config.ts), so it is never indexed.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { categoryMetadata, splitCategoryPath } from "@/components/shop/categoryMeta";

// Cache Components needs at least one path at build. Only the root category: every other one is built on its first visit.
export function generateStaticParams() {
  return [{ path: ["shop-by-category"] }];
}

export async function generateMetadata({ params }: PageProps<"/product-category-static/[...path]">): Promise<Metadata> {
  return categoryMetadata((await params).path);
}

async function Inner({ params }: PageProps<"/product-category-static/[...path]">) {
  const { segments, page } = splitCategoryPath((await params).path);
  return <ShopRoute segments={segments} page={page} searchParams={Promise.resolve({})} bodyClass="tax-product_cat" />;
}

export default function Page(props: PageProps<"/product-category-static/[...path]">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Inner {...props} />
    </Suspense>
  );
}
