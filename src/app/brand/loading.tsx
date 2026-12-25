import ShopSkeleton from "@/components/shop/ShopSkeleton";

// brand and colour pages have no sidebar
export default function Loading() {
  return <ShopSkeleton sidebar={false} />;
}
