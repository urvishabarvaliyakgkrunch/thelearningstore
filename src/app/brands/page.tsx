// src/app/brands/page.tsx
import type { Metadata } from "next";
import BrandsPage from "@/components/pages/BrandsPage";

export const metadata: Metadata = { title: "Brands" };

export default function Page() {
  return <BrandsPage />;
}
