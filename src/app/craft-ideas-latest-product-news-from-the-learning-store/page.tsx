// src/app/craft-ideas-latest-product-news-from-the-learning-store/page.tsx
import type { Metadata } from "next";
import BlogList from "@/components/pages/BlogList";

export const metadata: Metadata = { title: "Craft Ideas & Latest Product News From The Learning Store" };

export default function Page() {
  return <BlogList />;
}
