// src/app/[slug]/page.tsx
// Blog posts live at the site root in WP (/post-slug/), so they are served from this dynamic route.
// Posts come live from WP (src/lib/wpBlog.ts, tag blog-post-<slug>); unknown slug = 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostPage from "@/components/pages/BlogPostPage";
import { getBlogPost, getBlogPosts } from "@/lib/wpBlog";

export async function generateStaticParams() {
  return (await getBlogPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();
  return <BlogPostPage post={post} />;
}
