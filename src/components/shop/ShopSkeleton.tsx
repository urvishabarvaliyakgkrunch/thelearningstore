// src/components/shop/ShopSkeleton.tsx
// Shop / category / tag / brand / colour / search while the grid loads: crumb, title, sidebar blocks, toolbar, product cards
import Skeleton from "@/components/ui/Skeleton";

export function ProductCardsSkeleton({ count = 9, columns = 3 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <div className={`tls-skel-grid${columns === 4 ? " tls-skel-grid--4" : ""}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="tls-skel-card">
          <Skeleton className="tls-skel--sq" />
          <div className="tls-skel-card__body">
            <Skeleton className="tls-skel--line" style={{ width: "40%" }} />
            <Skeleton className="tls-skel--line" style={{ width: "90%" }} />
            <Skeleton className="tls-skel--line" style={{ width: "30%" }} />
            <Skeleton className="tls-skel--btn" />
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
    <main id="main" className="site-main tls-skel-main" role="status" aria-label="Loading products">
      <div className="tls-skel-wrap tls-skel-wrap--head">
        <Skeleton className="tls-skel--crumb" />
        <Skeleton className="tls-skel--title" />
      </div>
      <div className={`kg-shop-layout${sidebar ? "" : " kg-shop-layout--no-sidebar"}`}>
        {sidebar && (
          <aside className="kg-shop-layout__sidebar tls-skel-stack">
            <Skeleton className="tls-skel--line" style={{ width: "50%", height: 20 }} />
            <Skeleton className="tls-skel--line" style={{ width: "80%" }} />
            <Skeleton className="tls-skel--line" style={{ width: "70%" }} />
            <Skeleton style={{ height: 70, marginTop: 24 }} />
            <Skeleton style={{ height: 60, marginTop: 24 }} />
            <Skeleton style={{ height: 160, marginTop: 24 }} />
          </aside>
        )}
        <div className="kg-shop-layout__main">
          <Skeleton style={{ height: 44, marginBottom: 18 }} />
          <ProductCardsSkeleton />
        </div>
      </div>
    </main>
  );
  return wrap ? <div className="woocommerce woocommerce-page">{body}</div> : body;
}
