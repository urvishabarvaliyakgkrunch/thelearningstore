// src/app/compare-products/page.tsx
import type { Metadata } from "next";
import ComparePage from "@/components/lists/ComparePage";
import ListShell from "@/components/lists/ListShell";

export const metadata: Metadata = { title: "Compare Products", robots: { index: false } };

export default function Page() {
  return (
    <ListShell title="Compare Products">
      <ComparePage />
    </ListShell>
  );
}
