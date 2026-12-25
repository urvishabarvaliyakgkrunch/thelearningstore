// src/app/compare-products/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/wpPageTitle";
import ComparePage from "@/components/lists/ComparePage";
import ListShell from "@/components/lists/ListShell";
import { getPageTitle } from "@/lib/wpPageTitle";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("compare-products", { robots: { index: false } });

export default async function Page() {
  return (
    <ListShell title={await getPageTitle("compare-products")}>
      <ComparePage />
    </ListShell>
  );
}
