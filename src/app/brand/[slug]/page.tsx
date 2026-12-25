// src/app/brand/[slug]/page.tsx
// Per-request copy: only reached when the URL has a filter (?orderby= ...). A plain URL is rewritten to
// /brand-static/<slug>/ (next.config.ts), which the CDN serves without a function call.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { brandMetadata } from "@/components/shop/brandMeta";

export async function generateMetadata({ params }: PageProps<"/brand/[slug]">): Promise<Metadata> {
  return brandMetadata((await params).slug);
}

async function Inner({ params, searchParams }: PageProps<"/brand/[slug]">) {
  return <ShopRoute segments={null} page={1} searchParams={searchParams} bodyClass="tax-product_brand" mode={{ brandSlug: (await params).slug }} />;
}

export default function Page(props: PageProps<"/brand/[slug]">) {
  return <Suspense fallback={<ShopSkeleton sidebar={false} />}><Inner {...props} /></Suspense>;
}
