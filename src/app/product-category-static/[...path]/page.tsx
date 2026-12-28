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

// Built at deploy: ONLY the root (Next needs at least one). Every other category is built on its first visit and then cached;
// the post-deploy warm-up (npm run warmup / .github/workflows/warmup.yml) visits the top ones, so deploys stay short (was ~25 pages = 25 WP calls).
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
