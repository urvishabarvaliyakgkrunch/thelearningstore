// src/app/[slug]/page.tsx
// Blog posts live at the site root in WP (/post-slug/), so they are served from this dynamic route.
// Posts come live from WP (src/lib/wpBlog.ts, tag blog-post-<slug>); unknown slug = 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostPage from "@/components/pages/BlogPostPage";
import { getBlogList, getBlogPost } from "@/lib/wpBlog";

// ONE sample at deploy (newest post, from the cached blog list). With a sample, every other post is rendered on its FIRST
// visit and then kept as a whole static page (ISR/CDN): no function run and no WP call per visit, until WP clears blog-post-<slug>.
export async function generateStaticParams() {
  return [{ slug: (await getBlogList()).posts[0]?.slug ?? "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  return post ? { title: post.title, description: post.excerpt, alternates: { canonical: `/${slug}/` }, openGraph: { type: "article", title: post.title, ...(post.image ? { images: [post.image] } : {}) } } : {};
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  // WP did not answer: error page (not kept in the ISR cache, next visit retries); at build a 404 so one hiccup cannot fail the deploy
  if (post === undefined && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("The blog could not load this post right now.");
  if (!post) notFound();
  return <BlogPostPage post={post} />;
}
