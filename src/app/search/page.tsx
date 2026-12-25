// src/app/search/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import SearchRoute from "@/components/shop/SearchRoute";

export const metadata: Metadata = { title: "Search results", robots: { index: false, follow: true } };

export default function Page({ searchParams }: PageProps<"/search">) {
  return <Suspense fallback={<ShopSkeleton />}><SearchRoute page={1} searchParams={searchParams} /></Suspense>;
}
