// src/components/pages/BlogPostPage.tsx
import Image from "next/image";
import Link from "next/link";
import { wpImage } from "@/lib/wpUrl";
import type { BlogPost } from "@/types/blog";
import PageFrame from "./PageFrame";

const LIST = { name: "Craft Ideas & Latest Product News From The Learning Store", href: "/craft-ideas-latest-product-news-from-the-learning-store/" };

const Field = ({ id, label, required, textarea }: { id: string; label: string; required?: boolean; textarea?: boolean }) => (
  <div className={`tls-blog-single__form-group${required ? " tls-blog-single__form-group--required" : ""}`}>
    <label className="tls-blog-single__label" htmlFor={id}>{label}</label>
    <div className="tls-blog-single__field">
      {textarea ? (
        <textarea name={id} rows={10} id={id} className="tls-blog-single__textarea" required={required} />
      ) : (
        <input type={id === "email" ? "email" : "text"} name={id} id={id} className="tls-blog-single__input" required={required} />
      )}
    </div>
  </div>
);

export default function BlogPostPage({ post }: { post: BlogPost }) {
  const cat = post.category as string[];
  return (
    <PageFrame prefix="tls-blog-single" title={post.title} crumbs={[LIST, { name: post.title, href: `/${post.slug}/` }]}>
      <article className="tls-blog-single__details post type-post">
        <div className="tls-blog-single__image">
          <span className="tls-blog-single__date">{post.day} <em>{post.month}</em></span>
          <Image src={wpImage(post.heroImage || post.image)} alt={post.title} width={1060} height={400} sizes="(max-width: 1100px) 100vw, 1060px" priority />
        </div>
        <div className="tls-blog-single__stats-wrap">
          <div className="tls-blog-single__stats">
            <span className="tls-blog-single__posted">Posted By</span>
            <span className="tls-blog-single__author">{post.author}</span>
            <span className="tls-blog-single__comment">0 Comment(s)</span>
            <span className="tls-blog-single__view">{post.views} View(s)</span>
            {cat.length === 2 && (
              <span className="tls-blog-single__category"><Link href={cat[0]}>{cat[1]}</Link></span>
            )}
          </div>
        </div>
        {/* Trusted HTML from our own WordPress editor */}
        <div className="tls-blog-single__content" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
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
          <form className="tls-blog-single__form" id="commentform" action="#">
            <Field id="author" label="Your Name" required />
            <Field id="email" label="E-Mail Address" required />
            <Field id="url" label="entry_website" />
            <Field id="comment" label="Comments" required textarea />
            <div className="tls-blog-single__buttons">
              <button type="submit" className="tls-blog-single__submit" name="submit">Submit</button>
            </div>
          </form>
        </div>
      </div>
    </PageFrame>
  );
}
