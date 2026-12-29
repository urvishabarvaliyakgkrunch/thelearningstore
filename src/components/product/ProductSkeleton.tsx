// src/components/product/ProductSkeleton.tsx
// Single product page while it loads: title, gallery, tabs + description, price and buy box, related row
import Skeleton from "@/components/ui/Skeleton";
import { ProductCardsSkeleton } from "@/components/shop/ShopSkeleton";

export default function ProductSkeleton() {
  return (
    <main id="main" className="site-main tls-skel-main" role="status" aria-label="Loading product">
      <div className="tls-skel-wrap">
        <Skeleton className="tls-skel--crumb" />
        <Skeleton className="tls-skel--title" style={{ width: "min(560px, 90%)" }} />
        <div className="tls-skel-cols--even tls-skel-cols">
          <Skeleton style={{ aspectRatio: "1 / 1", width: "100%" }} />
          <div className="tls-skel-stack">
            <Skeleton style={{ height: 36, width: "60%" }} />
            <Skeleton style={{ height: 120 }} />
            <Skeleton style={{ height: 40, width: "35%", marginTop: 20 }} />
            <Skeleton className="tls-skel--line" style={{ width: "50%" }} />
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
