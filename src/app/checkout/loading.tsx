import { CartSkeleton } from "@/components/skeletons/CartSkeletons";

export default function Loading() {
  return <CartSkeleton title="Checkout" bodyClass="woocommerce-checkout" label="Loading checkout" />;
}
