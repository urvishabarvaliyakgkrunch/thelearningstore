// src/app/checkout/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import CartShell from "@/components/cart/CartShell";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import { getCheckoutConfig } from "@/lib/checkoutConfig";
import { getPageTitle } from "@/lib/wpPageTitle";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("checkout", { robots: { index: false } });

export default async function Page() {
  const config = await getCheckoutConfig();
  return (
    <CartShell title={await getPageTitle("checkout")} bodyClass="woocommerce-checkout">
      <CheckoutClient config={config} />
    </CartShell>
  );
}
