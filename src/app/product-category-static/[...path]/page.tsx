// src/app/product-category-static/[...path]/page.tsx
// STATIC COPY of /product-category/<path>/ (and /page/N/) for URLs without a filter. next.config.ts rewrites the plain
// URL here (the visitor's address does not change). It reads params only (no searchParams, no cookies), so each
// category is rendered ONCE on its first visit and then served from the CDN/ISR cache: no function call per visit.
// Opened directly, /product-category-static/... redirects to the real URL (next.config.ts), so it is never indexed.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { ancestors } from "@/lib/categoryTree";
import { getCategories } from "@/lib/wc";
import { getShopCategories } from "@/lib/wpShopView";
import { categoryMetadata, splitCategoryPath } from "@/components/shop/categoryMeta";

// Built at deploy: the root + its sub-categories (2 levels, ~25 pages), so the first visitor of those
// does not wait for WordPress. Deeper categories are built on their first visit. WP down at build = root only.
export async function generateStaticParams() {
  const root = [{ path: ["shop-by-category"] }];
  try {
    // the site-wide shop part (1 cached call, the category pages read it anyway); Store API list (6 calls) only as fallback
    const cats = (await getShopCategories()) ?? (await getCategories());
    const ok = cats.filter((c) => c.count > 0 && !["uncategorized", "discount-allowed", "paint-adhesives"].includes(c.slug));
    const paths = ok
      .map((c) => [...ancestors(cats, c).map((a) => a.slug)])
      .filter((segs) => segs[0] === "shop-by-category" && segs.length <= 2);
    return paths.length ? paths.map((path) => ({ path })) : root;
  } catch {
    return root;
  }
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
