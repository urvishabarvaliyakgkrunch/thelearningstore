// src/components/checkout/CheckoutSkeleton.tsx
// Placeholder while the cart loads (same height as the form, so the page does not jump)
export default function CheckoutSkeleton() {
  return <div role="status" aria-label="Loading checkout" style={{ minHeight: 480, background: "#f3f3f3", borderRadius: 4 }} />;
}
