// src/components/checkout/CheckoutSkeleton.tsx
// Placeholder while the cart loads (same height as the form, so the page does not jump)
import { skelCols } from "@/components/ui/skeletonStyles";
import Skeleton from "@/components/ui/Skeleton";

export default function CheckoutSkeleton() {
  return (
    <div role="status" aria-label="Loading checkout" style={{ minHeight: 480 }}>
      <div className={skelCols()}>
        <div>
          <Skeleton style={{ height: 26, width: "40%", marginBottom: 14 }} />
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} style={{ height: 44, marginBottom: 10 }} />)}
        </div>
        <div>
          <Skeleton style={{ height: 26, width: "50%", marginBottom: 14 }} />
          <Skeleton style={{ height: 240 }} />
          <Skeleton style={{ height: 46, marginTop: 14 }} />
        </div>
      </div>
    </div>
  );
}
