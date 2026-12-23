// src/app/cart/page.tsx
import type { Metadata } from "next";
import CartPageClient from "@/components/cart/CartPageClient";
import CartShell from "@/components/cart/CartShell";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function Page() {
  return (
    <CartShell title="Cart" bodyClass="woocommerce-cart">
      <CartPageClient />
    </CartShell>
  );
}
