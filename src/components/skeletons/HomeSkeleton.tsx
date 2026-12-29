// src/components/skeletons/HomeSkeleton.tsx
// Home: hero, category tiles, one product row
import { SK, skelWrap } from "@/components/ui/skeletonStyles";
import { HOME_MAIN } from "@/components/home/homeStyles";
import Skeleton from "@/components/ui/Skeleton";
import { ProductCardsSkeleton } from "@/components/shop/ShopSkeleton";

export default function HomeSkeleton() {
  return (
    <main id="content" className={HOME_MAIN} role="status" aria-label="Loading page">
      <Skeleton className={SK.hero} />
      <div className={skelWrap()}>
        <div className={SK.cats}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <Skeleton className={SK.sq} />
              <Skeleton className={SK.line} style={{ width: "70%", margin: "10px auto 0" }} />
            </div>
          ))}
        </div>
        <Skeleton className={SK.title} style={{ margin: "40px auto 20px" }} />
        <ProductCardsSkeleton count={4} columns={4} />
      </div>
    </main>
  );
}
