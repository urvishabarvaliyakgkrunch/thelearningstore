// src/components/shop/ShopSkeleton.tsx
export default function ShopSkeleton() {
  return (
    <main id="main" className="site-main" role="status" aria-label="Loading products">
      <div className="kg-shop-layout">
        <aside className="kg-shop-layout__sidebar"><div style={{ height: 400, background: "#f3f3f3" }} /></aside>
        <div className="kg-shop-layout__main">
          <div style={{ height: 60, background: "#f3f3f3", marginBottom: 15 }} />
          <div style={{ height: 600, background: "#f7f7f7" }} />
        </div>
      </div>
    </main>
  );
}
