"use client";
// src/components/skeletons/RouteSkeleton.tsx
// The skeleton of one page type (the same one that page's own loading.tsx shows). Used by NavGate (right after a click) and by
// the root loading.tsx (when Next does not know the next page's loading.tsx yet: it shows the last clicked page type, not home).
import AccountLoading from "@/components/account/AccountLoading";
import ProductSkeleton from "@/components/product/ProductSkeleton";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import { CartSkeleton, ListSkeleton } from "@/components/skeletons/CartSkeletons";
import HomeSkeleton from "@/components/skeletons/HomeSkeleton";
import { BlogListSkeleton, BlogPostSkeleton, BrandsSkeleton, ContactSkeleton, TextPageSkeleton } from "@/components/skeletons/PageSkeletons";
import { useLastKind, type SkelKind } from "@/components/layout/navPending";

export default function RouteSkeleton({ kind }: { kind: SkelKind }) {
  switch (kind) {
    case "shop": return <ShopSkeleton />;
    case "shop-nosidebar": return <ShopSkeleton sidebar={false} />;
    case "product": return <ProductSkeleton />;
    case "cart": return <CartSkeleton />;
    case "checkout": return <CartSkeleton title="Checkout" bodyClass="woocommerce-checkout" label="Loading checkout" />;
    case "order": return <CartSkeleton title="Order received" bodyClass="woocommerce-order-received" label="Loading your order" />;
    case "account": return <AccountLoading />;
    case "wishlist": return <ListSkeleton title="Wishlist" />;
    case "compare": return <ListSkeleton title="Compare products" />;
    case "brands": return <BrandsSkeleton />;
    case "contact": return <ContactSkeleton />;
    case "text": return <TextPageSkeleton />;
    case "blog-list": return <BlogListSkeleton />;
    case "blog-post": return <BlogPostSkeleton />;
    default: return <HomeSkeleton />;
  }
}

// Root loading.tsx: the last clicked page type; home on a first load (server render has no click)
export function LastRouteSkeleton() {
  return <RouteSkeleton kind={useLastKind() ?? "home"} />;
}
