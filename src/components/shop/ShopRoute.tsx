// src/components/shop/ShopRoute.tsx
import { Suspense } from "react";
import ShopPage, { type ShopMode } from "./ShopPage";
import ShopSkeleton from "./ShopSkeleton";

type Props = { segments: string[] | null; page: number; searchParams: Promise<{ [key: string]: string | string[] | undefined }>; bodyClass: string; mode?: ShopMode };

// Static shell + Suspense: the grid depends on ?filters, so it streams in
export default function ShopRoute({ segments, page, searchParams, bodyClass, mode }: Props) {
  return (
    <div className={`woocommerce woocommerce-page ${bodyClass}`}>
      <Suspense fallback={<ShopSkeleton sidebar={!(mode?.brandSlug || mode?.attr)} wrap={false} />}>
        <ShopPage segments={segments} page={page} searchParams={searchParams} mode={mode} />
      </Suspense>
    </div>
  );
}
