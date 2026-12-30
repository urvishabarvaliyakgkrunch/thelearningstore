// src/app/wishlist/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import ListShell from "@/components/lists/ListShell";
import { getPageTitle } from "@/lib/wpPageTitle";
import WishlistPage from "@/components/lists/WishlistPage";
import { WL_CONTENT } from "@/components/lists/wishlistStyles";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("wishlist", { robots: { index: false } });

export default async function Page() {
  return (
    <ListShell title={await getPageTitle("wishlist")} className="kg-wishlist-page" contentClass={WL_CONTENT}>
      <WishlistPage />
    </ListShell>
  );
}
