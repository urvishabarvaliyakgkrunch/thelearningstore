// src/components/product/ProductSkeleton.tsx
// Single product page while it loads: title, gallery, tabs + description, price and buy box, related row
import { SK, skelCols, skelWrap } from "@/components/ui/skeletonStyles";
import Skeleton from "@/components/ui/Skeleton";
import { ProductCardsSkeleton } from "@/components/shop/ShopSkeleton";

export default function ProductSkeleton() {
  return (
    <main id="main" className={`site-main ${SK.main}`} role="status" aria-label="Loading product">
      <div className={skelWrap()}>
        <Skeleton className={SK.crumb} />
        <Skeleton className={SK.title} style={{ width: "min(560px, 90%)" }} />
        <div className={skelCols(true)}>
          <Skeleton style={{ aspectRatio: "1 / 1", width: "100%" }} />
          <div className={SK.stack}>
            <Skeleton style={{ height: 36, width: "60%" }} />
            <Skeleton style={{ height: 120 }} />
            <Skeleton style={{ height: 40, width: "35%", marginTop: 20 }} />
            <Skeleton className={SK.line} style={{ width: "50%" }} />
            <Skeleton style={{ height: 90, marginTop: 20 }} />
            <Skeleton style={{ height: 46, width: 180, marginTop: 20 }} />
          </div>
        </div>
        <div style={{ marginTop: 40 }}>
          <ProductCardsSkeleton count={4} columns={4} />
        </div>
      </div>
    </main>
  );
}
