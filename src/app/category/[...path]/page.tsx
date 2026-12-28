// src/app/category/[...path]/page.tsx
// Blog category archive like WP (/category/<slug>/, linked from a blog post). Posts come from the cached blog list: no WP call of its own.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogList from "@/components/pages/BlogList";
import { firstBlogTerm, getBlogArchive } from "@/lib/wpBlog";

type Props = { params: Promise<{ path: string[] }> };
const slugOf = async (params: Props["params"]) => (await params).path.map((s) => decodeURIComponent(s)).join("/");

// ONE sample at deploy: every other archive is a static page after its first visit (cleared with the blog list tag)
export async function generateStaticParams() {
  return [{ path: [await firstBlogTerm("category")] }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const archive = await getBlogArchive("category", await slugOf(params));
  return archive ? { title: archive.name } : {};
}

export default async function Page({ params }: Props) {
  const archive = await getBlogArchive("category", await slugOf(params));
  // blog list read failed: error page (not kept in the cache, next visit retries); at build a 404 so one hiccup cannot fail the deploy
  if (archive === undefined && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("The blog could not load right now.");
  if (!archive) notFound();
  return <BlogList archive={archive} />;
}
