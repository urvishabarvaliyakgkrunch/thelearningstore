// src/components/skeletons/CartSkeletons.tsx
// Cart, checkout, wishlist / compare, my account and order received: same frames as the real pages, blocks inside
import Skeleton from "@/components/ui/Skeleton";

// The inner tls-skel-wrap = the 1320px box of the real page (its breadcrumb, title and form all sit in it); without it the blocks
// ran the full screen width and jumped in when the page came. list = wishlist / compare (narrower content, 1140px).
function Frame({ title, label, bodyClass, children, list = false }: { title: string; label: string; bodyClass: string; children: React.ReactNode; list?: boolean }) {
  return (
    <div className={`woocommerce woocommerce-page ${bodyClass}`} role="status" aria-label={label}>
      <main id="content" className="site-main page type-page hentry">
        <div className={`page-content tls-skel-wrap${list ? " tls-skel-wrap--list" : ""}`}>
          <Skeleton className="tls-skel--crumb" style={{ margin: "20px 0" }} />
          <h1 className="page-title entry-title">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}

const rows = (n: number, h = 70) => Array.from({ length: n }).map((_, i) => <Skeleton key={i} style={{ height: h, marginBottom: 10 }} />);

export function CartSkeleton({ title = "Cart", bodyClass = "woocommerce-cart", label = "Loading your cart" }: { title?: string; bodyClass?: string; label?: string }) {
  return (
    <Frame title={title} label={label} bodyClass={bodyClass}>
      <div className="tls-skel-cols">
        <div>{rows(3, 90)}</div>
        <div>
          <Skeleton style={{ height: 26, width: "50%", marginBottom: 14 }} />
          {rows(4, 36)}
          <Skeleton className="tls-skel--btn" style={{ width: "100%", height: 46, marginTop: 10 }} />
        </div>
      </div>
    </Frame>
  );
}

export function ListSkeleton({ title }: { title: string }) {
  return (
    <Frame title={title} label={`Loading ${title.toLowerCase()}`} bodyClass="kg-wishlist-page" list>
      {rows(4, 80)}
    </Frame>
  );
}

export function AccountSkeleton() {
  return (
    <Frame title="My account" label="Loading your account" bodyClass="woocommerce-account">
      <div className="tls-skel-cols">
        <div>
          <Skeleton style={{ height: 24, width: "40%", marginBottom: 14 }} />
          {rows(2, 46)}
          <Skeleton className="tls-skel--btn" />
        </div>
        <div>
          <Skeleton style={{ height: 24, width: "40%", marginBottom: 14 }} />
          {rows(3, 46)}
          <Skeleton className="tls-skel--btn" />
        </div>
      </div>
    </Frame>
  );
}

export function OrderSkeleton() {
  return (
    <div role="status" aria-label="Loading your order" style={{ minHeight: 320 }}>
      <Skeleton style={{ height: 60, marginBottom: 14 }} />
      {rows(3, 50)}
    </div>
  );
}
