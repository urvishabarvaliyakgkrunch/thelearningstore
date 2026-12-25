// src/app/product/[slug]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ProductPage from "@/components/product/ProductPage";
import ProductSkeleton from "@/components/product/ProductSkeleton";
import { getProductBundle } from "@/lib/wpProductView";

// No generateStaticParams, same as mcgautostyling-next: no product is built at deploy. Every product renders on its first visit
// (its WP data is cached by `"use cache: remote"`, tag product-<slug>); the page shell and skeleton are static.

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { product: p } = await getProductBundle(slug); // never throws: a failed read = default title
  return p ? { title: p.name } : {};
}

async function Inner({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  return <ProductPage slug={slug} />;
}

export default function Page(props: PageProps<"/product/[slug]">) {
  return (
    <div className="woocommerce woocommerce-page single-product addonify-qv-btn-over-image">
      <Suspense fallback={<ProductSkeleton />}>
        <Inner {...props} />
      </Suspense>
    </div>
  );
}
