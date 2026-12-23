// src/components/pages/WpContentPage.tsx
import { getWpPage } from "@/lib/wpContent";
import ContentPage from "./ContentPage";

// Reads the page from WordPress (cached) and renders it in the theme shell
export default async function WpContentPage({ slug }: { slug: string }) {
  const page = await getWpPage(slug);
  return <ContentPage slug={slug} title={page.title} html={page.html} heading={page.heading} image={page.image} />;
}
