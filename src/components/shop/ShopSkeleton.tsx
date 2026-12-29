// src/components/shop/ShopSkeleton.tsx
// Shop / category / tag / brand / colour / search while the grid loads: crumb, title, sidebar blocks, toolbar, product cards
import { SK, skelGrid, skelWrap } from "@/components/ui/skeletonStyles";
import { SIDEBAR, shopLayout, shopMain } from "./shopStyles";
import Skeleton from "@/components/ui/Skeleton";

export function ProductCardsSkeleton({ count = 9, columns = 3 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <div className={skelGrid(columns === 4 ? 4 : 3)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={SK.card}>
          <Skeleton className={SK.sq} />
          <div className={SK.cardBody}>
            <Skeleton className={SK.line} style={{ width: "40%" }} />
            <Skeleton className={SK.line} style={{ width: "90%" }} />
            <Skeleton className={SK.line} style={{ width: "30%" }} />
            <Skeleton className={SK.btn} />
          </div>
        </div>
      ))}
    </div>
  );
}

// wrap: the .woocommerce-page box the real shop page sits in (its CSS gives .kg-shop-layout the 1320px width). ShopRoute already
// has it around its Suspense fallback, so it passes wrap={false}; loading.tsx / NavGate need it here, or the skeleton is full width.
export default function ShopSkeleton({ sidebar = true, wrap = true }: { sidebar?: boolean; wrap?: boolean }) {
  const body = (
    <main id="main" className={`site-main ${SK.main}`} role="status" aria-label="Loading products">
      <div className={skelWrap("head")}>
        <Skeleton className={SK.crumb} />
        <Skeleton className={SK.title} />
      </div>
      <div className={shopLayout(sidebar)}>
        {sidebar && (
          <aside className={`${SIDEBAR} ${SK.stack}`}>
            <Skeleton className={SK.line} style={{ width: "50%", height: 20 }} />
            <Skeleton className={SK.line} style={{ width: "80%" }} />
            <Skeleton className={SK.line} style={{ width: "70%" }} />
            <Skeleton style={{ height: 70, marginTop: 24 }} />
            <Skeleton style={{ height: 60, marginTop: 24 }} />
            <Skeleton style={{ height: 160, marginTop: 24 }} />
          </aside>
        )}
        <div className={shopMain(sidebar)}>
          <Skeleton style={{ height: 44, marginBottom: 18 }} />
          <ProductCardsSkeleton />
        </div>
      </div>
    </main>
  );
  return wrap ? <div className="woocommerce woocommerce-page">{body}</div> : body;
}
