// src/app/about-us/page.tsx
import type { Metadata } from "next";
import WpContentPage from "@/components/pages/WpContentPage";
import { getWpPage } from "@/lib/wpContent";

const SLUG = "about-us";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getWpPage(SLUG)).title };
}

export default function Page() {
  return <WpContentPage slug={SLUG} />;
}
