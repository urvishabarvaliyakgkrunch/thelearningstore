// src/app/wishlist/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import ListShell from "@/components/lists/ListShell";
import { getPageTitle } from "@/lib/wpPageTitle";
import WishlistPage from "@/components/lists/WishlistPage";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("wishlist", { robots: { index: false } });

export default async function Page() {
  return (
    <ListShell title={await getPageTitle("wishlist")} className="kg-wishlist-page">
      <WishlistPage />
    </ListShell>
  );
}
