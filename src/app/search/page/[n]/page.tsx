// src/app/search/page/[n]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import SearchRoute from "@/components/shop/SearchRoute";

export const metadata: Metadata = { title: "Search results", robots: { index: false, follow: true } };

async function Inner({ params, searchParams }: PageProps<"/search/page/[n]">) {
  return <SearchRoute page={Number((await params).n) || 1} searchParams={searchParams} />;
}

export default function Page(props: PageProps<"/search/page/[n]">) {
  return <Suspense fallback={<ShopSkeleton />}><Inner {...props} /></Suspense>;
}
