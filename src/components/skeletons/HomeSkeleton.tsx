// src/components/skeletons/HomeSkeleton.tsx
// Home: hero, category tiles, one product row
import Skeleton from "@/components/ui/Skeleton";
import { ProductCardsSkeleton } from "@/components/shop/ShopSkeleton";

export default function HomeSkeleton() {
  return (
    <main id="content" className="site-main tls-homepage" role="status" aria-label="Loading page">
      <Skeleton className="tls-skel-hero" />
      <div className="tls-skel-wrap">
        <div className="tls-skel-cats">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="tls-skel--sq" />
              <Skeleton className="tls-skel--line" style={{ width: "70%", margin: "10px auto 0" }} />
            </div>
          ))}
        </div>
        <Skeleton className="tls-skel--title" style={{ margin: "40px auto 20px" }} />
        <ProductCardsSkeleton count={4} columns={4} />
      </div>
    </main>
  );
}
