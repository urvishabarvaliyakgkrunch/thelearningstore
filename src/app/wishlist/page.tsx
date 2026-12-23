// src/app/wishlist/page.tsx
import type { Metadata } from "next";
import ListShell from "@/components/lists/ListShell";
import WishlistPage from "@/components/lists/WishlistPage";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function Page() {
  return (
    <ListShell title="Wishlist">
      <WishlistPage />
    </ListShell>
  );
}
