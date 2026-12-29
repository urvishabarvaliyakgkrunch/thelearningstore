// src/components/skeletons/PageSkeletons.tsx
// Content pages (about, delivery, privacy, terms, contact, blog, brands) while their WP content loads
import { SK, skelCols, skelGrid, skelWrap } from "@/components/ui/skeletonStyles";
import Skeleton from "@/components/ui/Skeleton";

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <main id="content" className={`site-main ${SK.main}`} role="status" aria-label={label}>
      <div className={skelWrap()}>
        <Skeleton className={SK.crumb} />
        <Skeleton className={SK.title} />
        {children}
      </div>
    </main>
  );
}

const widths = ["100%", "96%", "100%", "88%", "100%", "92%", "60%"];

export function TextPageSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <Frame label={label}>
      <div className={SK.stack}>
        {[0, 1, 2].map((g) => (
          <div key={g} style={{ marginBottom: 26 }}>
            <Skeleton style={{ height: 22, width: "35%", marginBottom: 14 }} />
            {widths.map((w, i) => <Skeleton key={i} className={SK.line} style={{ width: w }} />)}
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function BlogListSkeleton() {
  return (
    <Frame label="Loading blog">
      <div className={skelGrid()}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={SK.card}>
            <Skeleton style={{ aspectRatio: "4 / 3", width: "100%" }} />
            <div className={SK.cardBody}>
              <Skeleton className={SK.line} style={{ width: "50%" }} />
              <Skeleton className={SK.line} style={{ width: "95%", height: 18 }} />
              <Skeleton className={SK.line} style={{ width: "100%" }} />
              <Skeleton className={SK.line} style={{ width: "70%" }} />
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function BlogPostSkeleton() {
  return (
    <Frame label="Loading article">
      <Skeleton style={{ aspectRatio: "16 / 7", width: "100%", marginBottom: 22 }} />
      <div className={SK.stack}>
        {widths.concat(widths).map((w, i) => <Skeleton key={i} className={SK.line} style={{ width: w }} />)}
      </div>
    </Frame>
  );
}

export function BrandsSkeleton() {
  return (
    <Frame label="Loading brands">
      <Skeleton style={{ height: 38, marginBottom: 24 }} />
      <div className={SK.cats}>
        {Array.from({ length: 18 }).map((_, i) => <Skeleton key={i} className={SK.sq} />)}
      </div>
    </Frame>
  );
}

export function ContactSkeleton() {
  return (
    <Frame label="Loading contact page">
      <div className={skelCols(true)}>
        <div className={SK.stack}>
          <Skeleton style={{ height: 22, width: "40%" }} />
          <Skeleton className={SK.line} style={{ width: "70%" }} />
          <Skeleton className={SK.line} style={{ width: "50%" }} />
          <Skeleton style={{ height: 260, marginTop: 20 }} />
        </div>
        <div className={SK.stack}>
          <Skeleton style={{ height: 22, width: "40%" }} />
          <Skeleton style={{ height: 44 }} />
          <Skeleton style={{ height: 44 }} />
          <Skeleton style={{ height: 140 }} />
          <Skeleton className={SK.btn} />
        </div>
      </div>
    </Frame>
  );
}
