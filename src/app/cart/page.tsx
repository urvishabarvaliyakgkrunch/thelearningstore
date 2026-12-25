// src/app/cart/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import CartPageClient from "@/components/cart/CartPageClient";
import CartShell from "@/components/cart/CartShell";
import { getCheckoutConfig } from "@/lib/checkoutConfig";
import { getPageTitle } from "@/lib/wpPageTitle";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("cart", { robots: { index: false } });

export default async function Page() {
  const config = await getCheckoutConfig(); // countries + counties for "Change address"
  return (
    <CartShell title={await getPageTitle("cart")} bodyClass="woocommerce-cart">
      <CartPageClient countries={config?.all_countries ?? config?.countries ?? []} />
    </CartShell>
  );
}
