// src/app/brand-static/[slug]/page.tsx
// STATIC COPY of /brand/<slug>/ for URLs without a filter (next.config.ts rewrites it here; the address does not change).
// Params only, no searchParams: built once per brand, then served from the CDN. Opened directly it redirects to /brand/<slug>/.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { brandMetadata, firstBrandSlug } from "@/components/shop/brandMeta";

export async function generateStaticParams() {
  return [{ slug: await firstBrandSlug() }];
}

export async function generateMetadata({ params }: PageProps<"/brand-static/[slug]">): Promise<Metadata> {
  return brandMetadata((await params).slug);
}

async function Inner({ params }: PageProps<"/brand-static/[slug]">) {
  return <ShopRoute segments={null} page={1} searchParams={Promise.resolve({})} bodyClass="tax-product_brand" mode={{ brandSlug: (await params).slug }} />;
}

export default function Page(props: PageProps<"/brand-static/[slug]">) {
  return <Suspense fallback={<ShopSkeleton sidebar={false} />}><Inner {...props} /></Suspense>;
}
