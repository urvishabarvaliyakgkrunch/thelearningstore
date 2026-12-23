// src/app/privacy/page.tsx
import type { Metadata } from "next";
import WpContentPage from "@/components/pages/WpContentPage";
import { getWpPage } from "@/lib/wpContent";

const SLUG = "privacy";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getWpPage(SLUG)).title };
}

export default function Page() {
  return <WpContentPage slug={SLUG} />;
}
