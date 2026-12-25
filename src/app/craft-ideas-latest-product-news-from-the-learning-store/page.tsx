// src/app/craft-ideas-latest-product-news-from-the-learning-store/page.tsx
import type { Metadata } from "next";
import { getBlogList } from "@/lib/wpBlog";
import BlogList from "@/components/pages/BlogList";

// same cached call as the page (no extra WP call for the title)
export async function generateMetadata(): Promise<Metadata> {
  const { title } = await getBlogList();
  return title ? { title } : {};
}

export default function Page() {
  return <BlogList />;
}
