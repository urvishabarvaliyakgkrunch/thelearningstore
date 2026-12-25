// src/app/brands/page.tsx
import type { Metadata } from "next";
import { getBrandsPage } from "@/lib/wpBrandsPage";
import BrandsPage from "@/components/pages/BrandsPage";

// same cached read as the page body: no extra WP call for the title
export async function generateMetadata(): Promise<Metadata> {
  const { title } = await getBrandsPage();
  return title ? { title } : {};
}

export default function Page() {
  return <BrandsPage />;
}
