import { CartSkeleton } from "@/components/skeletons/CartSkeletons";

export default function Loading() {
  return <CartSkeleton title="Order received" bodyClass="woocommerce-order-received" label="Loading your order" />;
}
