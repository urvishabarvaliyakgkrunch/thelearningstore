// src/lib/wpBlog.ts
// Blog posts from WPGraphQL (cached "use cache: remote"), empty list when WP does not answer (cached 1 minute only).
// Tags: BLOG_LIST_TAG (list) and blogPostTag(slug) (one post): /api/revalidate/?blog=slug
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { BLOG_LIST_TAG, WP_PAGES_TAG, blogPostTag, wpPageTag } from "@/lib/cacheTags";
import { decode, plainText } from "@/lib/html";
import { toPath, wpQuery } from "@/lib/wpGraphql";
import type { BlogPost } from "@/types/blog";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const LIST_MAX = 100; // posts in the one list call

const FIELDS = `slug title date excerpt commentCount
  author{node{name}} featuredImage{node{sourceUrl}}
  categories{nodes{name uri}} tags{nodes{name uri}}`;

type Node = {
  slug: string; title: string; date: string; excerpt?: string | null; content?: string | null; commentCount?: number | null;
  author?: { node?: { name?: string } | null } | null;
  featuredImage?: { node?: { sourceUrl?: string } | null } | null;
  categories?: { nodes: { name: string; uri: string }[] } | null;
  tags?: { nodes: { name: string; uri: string }[] } | null;
};

function toPost(n: Node): BlogPost {
  const d = n.date.slice(0, 10).split("-"); // WP gives the site's local date: 2026-06-03T14:54:44
  const img = n.featuredImage?.node?.sourceUrl ?? "";
  const cat = n.categories?.nodes?.[0];
  return {
    slug: n.slug,
    title: decode(n.title),
    day: d[2] ?? "",
    month: MONTHS[Number(d[1]) - 1] ?? "",
    image: img,
    heroImage: img,
    excerpt: plainText(n.excerpt ?? ""),
    author: n.author?.node?.name ?? "",
    comments: n.commentCount ?? 0,
    category: cat ? [toPath(cat.uri), decode(cat.name)] : [],
    categories: (n.categories?.nodes ?? []).map((c) => ({ href: toPath(c.uri), name: decode(c.name) })),
    tags: (n.tags?.nodes ?? []).map((t) => ({ href: toPath(t.uri), name: decode(t.name) })),
    contentHtml: n.content ?? "",
  };
}

export const BLOG_LIST_SLUG = "craft-ideas-latest-product-news-from-the-learning-store";

// Blog list page in ONE call: all published posts, newest first (WP has about 15; capped at 100) + the WP page title
async function readBlogList(): Promise<{ posts: BlogPost[]; title: string }> {
  "use cache: remote";
  cacheTag(BLOG_LIST_TAG, WP_PAGES_TAG, wpPageTag(BLOG_LIST_SLUG));
  try {
    const data = await wpQuery<{ posts: { nodes: Node[] }; listPage: { nodes: { title: string }[] } }>(
      `query($slug:String!){ posts(first:${LIST_MAX}, where:{status:PUBLISH, orderby:{field:DATE, order:DESC}}){ nodes{ ${FIELDS} } }
        listPage: pages(first:1, where:{name:$slug}){ nodes{ title } } }`,
      { slug: BLOG_LIST_SLUG },
      "blog-list",
    );
    const title = decode(data.listPage.nodes[0]?.title ?? "");
    if (!data.posts.nodes.length || !title) throw new Error("no posts");
    cacheLife("weeks");
    return { posts: data.posts.nodes.map(toPost), title };
  } catch {
    cacheLife("failed");
    return { posts: [], title: "" };
  }
}

export const getBlogPosts = async (): Promise<BlogPost[]> => (await getBlogList()).posts;

// One post with full content; null = no such post (404), undefined = WP did not answer (never a cached 404)
async function readBlogPost(slug: string): Promise<BlogPost | null | undefined> {
  "use cache: remote";
  cacheTag(blogPostTag(slug));
  try {
    const data = await wpQuery<{ post: Node | null }>(
      `query($slug:ID!){ post(id:$slug, idType:SLUG){ ${FIELDS} content } }`,
      { slug },
    );
    cacheLife("weeks");
    return data.post ? toPost(data.post) : null;
  } catch {
    cacheLife("failed");
    return undefined;
  }
}
export const getBlogList = cache(readBlogList); // one lookup per request
// Every unknown root address (/abc/, bots) lands on app/[slug]: the cached blog list already says it is no post, so no WP call.
// List failed, or full (LIST_MAX: older posts are not in it) = ask WP for this one post.
const slugKey = (slug: string) => {
  try {
    return decodeURIComponent(slug).toLowerCase(); // a non-English slug comes encoded from one side and decoded from the other
  } catch {
    return slug.toLowerCase();
  }
};
export const getBlogPost = cache(async (slug: string): Promise<BlogPost | null | undefined> => {
  const { posts } = await getBlogList();
  const complete = posts.length > 0 && posts.length < LIST_MAX;
  if (complete && !posts.some((p) => slugKey(p.slug) === slugKey(slug))) return null;
  return readBlogPost(slug);
}); // one lookup per request

// Blog category / tag archive (/category/<slug>/, /tag/<slug>/) from the SAME cached blog list: no WP call of its own.
// null = no such term (404); undefined = the blog list read failed (error page, never a cached 404)
type Archive = { name: string; href: string; posts: BlogPost[] };
const termsOf = (kind: "category" | "tag", p: BlogPost) => (kind === "category" ? p.categories : p.tags) ?? []; // ?? []: an older cached list has no categories

export async function getBlogArchive(kind: "category" | "tag", slug: string): Promise<Archive | null | undefined> {
  const { posts } = await getBlogList();
  if (!posts.length) return undefined;
  const href = `/${kind}/${slug}/`;
  const hits = posts.filter((p) => termsOf(kind, p).some((t) => t.href === href));
  return hits.length ? { name: termsOf(kind, hits[0]).find((t) => t.href === href)?.name ?? slug, href, posts: hits } : null;
}

// One sample term for generateStaticParams (with a sample, every other archive is static after its first visit)
export async function firstBlogTerm(kind: "category" | "tag"): Promise<string> {
  const p = (await getBlogList()).posts.find((x) => termsOf(kind, x).length);
  const href = p ? termsOf(kind, p)[0].href : "";
  return href.split("/").filter(Boolean).pop() ?? "__placeholder__";
}
