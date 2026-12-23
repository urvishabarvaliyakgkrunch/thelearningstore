// src/app/checkout/page.tsx
import type { Metadata } from "next";
import CartShell from "@/components/cart/CartShell";
import CheckoutClient from "@/components/cart/CheckoutClient";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function Page() {
  return (
    <CartShell title="Checkout" bodyClass="woocommerce-checkout">
      <CheckoutClient />
    </CartShell>
  );
}
