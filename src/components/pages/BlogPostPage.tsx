// src/components/pages/BlogPostPage.tsx
import { optimizeHtmlImages } from "@/lib/htmlImages";
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { wpImage } from "@/lib/wpUrl";
import type { BlogPost } from "@/types/blog";
import BlogCommentForm from "./BlogCommentForm";
import PageFrame from "./PageFrame";
import ViewCount from "./ViewCount";

const LIST = { name: "Craft Ideas & Latest Product News From The Learning Store", href: "/craft-ideas-latest-product-news-from-the-learning-store/" };

export default function BlogPostPage({ post }: { post: BlogPost }) {
  const cat = post.category as string[];
  return (
    <PageFrame prefix="tls-blog-single" title={post.title} crumbs={[LIST, { name: post.title, href: `/${post.slug}/` }]}>
      <article className="tls-blog-single__details post type-post">
        <div className="tls-blog-single__image">
          <span className="tls-blog-single__date">{post.day} <em>{post.month}</em></span>
          {(post.heroImage || post.image) && <Image src={wpImage(post.heroImage || post.image)} alt={post.title} width={1060} height={400} sizes="(max-width: 1100px) 100vw, 1060px" preload loading="eager" fetchPriority="high" />}
        </div>
        <div className="tls-blog-single__stats-wrap">
          <div className="tls-blog-single__stats">
            <span className="tls-blog-single__posted">Posted By</span>
            <span className="tls-blog-single__author">{post.author}</span>
            <span className="tls-blog-single__comment">{post.comments ?? 0} Comment(s)</span>
            <ViewCount slug={post.slug} hit className="tls-blog-single__view" suffix=" View(s)" />
            {cat.length === 2 && (
              <span className="tls-blog-single__category"><Link href={cat[0]}>{cat[1]}</Link></span>
            )}
          </div>
        </div>
        {/* Trusted HTML from our own WordPress editor */}
        <div className="tls-blog-single__content" dangerouslySetInnerHTML={{ __html: optimizeHtmlImages(post.contentHtml) }} />
        {post.tags.length > 0 && (
          <div className="tls-blog-single__tags">
            <span className="tls-blog-single__tags-title">Tags:</span>
            {post.tags.map((t) => (
              <Link key={t.href} className="tls-blog-single__tag" href={t.href}>{t.name}</Link>
            ))}
          </div>
        )}
      </article>
      <div className="tls-blog-single__comments">
        <div className="tls-blog-single__comment-form">
          <h3 className="tls-blog-single__comment-title">Leave a Comment</h3>
          <BlogCommentForm slug={post.slug} />
        </div>
      </div>
    </PageFrame>
  );
}
