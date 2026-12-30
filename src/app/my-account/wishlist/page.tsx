// src/app/my-account/wishlist/page.tsx
import type { Metadata } from "next";
import AccountFrame from "@/components/account/AccountFrame";
import WishlistPage from "@/components/lists/WishlistPage";
import { requireUser } from "@/lib/account/currentUser";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

// Wishlist as a My account tab (same list as /wishlist/)
export default async function Page() {
  await requireUser();
  return (
    <AccountFrame active="wishlist" title="My account">
      <div className="kg-account-wishlist">
        <h3 className="kg-account-wishlist__title mt-0 mb-[30px] text-[16px] leading-[1.2] font-[700] text-tls-text [&::after]:hidden">Wishlist</h3>
        <WishlistPage account />
      </div>
    </AccountFrame>
  );
}
