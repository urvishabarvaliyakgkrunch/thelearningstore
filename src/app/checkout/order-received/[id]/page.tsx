// src/app/checkout/order-received/[id]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CartShell from "@/components/cart/CartShell";
import OrderReceived from "@/components/checkout/OrderReceived";
import { OrderSkeleton } from "@/components/skeletons/CartSkeletons";
import { wpFetch } from "@/lib/wpFetch";

export const metadata: Metadata = { title: "Order received", robots: { index: false, follow: false } };

// Per-customer data read at request time (order id + key from the URL): this page may block on navigation
// (Next instant validation off), same as the my-account pages. Without it `next dev` stops on Date.now() in wpFetch.
export const instant = false;

async function Order({ params, searchParams }: PageProps<"/checkout/order-received/[id]">) {
  // Request time only: the order is read live from WP (wpFetch uses Date.now(), not allowed while prerendering)
  await connection();
  const id = Number((await params).id) || 0;
  const key = String((await searchParams).key ?? "");
  const res = id && key ? await wpFetch(`${process.env.WP_URL}/wp-json/tls-checkout/v1/order/${id}?key=${encodeURIComponent(key)}`, { cache: "no-store", headers: { "Content-Type": "application/json" } }).catch(() => null) : null;
  if (!res || res.status === 404) notFound();
  if (!res.ok) return <ul className="woocommerce-error"><li>We could not load your order right now. Please refresh this page.</li></ul>;
  return <OrderReceived order={await res.json()} />;
}

// Per customer and never cached: the key in the URL is the proof
export default function Page(props: PageProps<"/checkout/order-received/[id]">) {
  return (
    <CartShell title="Order received" bodyClass="woocommerce-order-received">
      <Suspense fallback={<OrderSkeleton />}><Order {...props} /></Suspense>
    </CartShell>
  );
}
