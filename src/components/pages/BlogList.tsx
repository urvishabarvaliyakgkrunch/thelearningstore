// src/components/pages/BlogList.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { getBlogList } from "@/lib/wpBlog";
import { wpImageOr } from "@/lib/wpUrl";
import PageFrame from "./PageFrame";
import ViewCount from "./ViewCount";
import type { BlogPost } from "@/types/blog";

const LIST_HREF = "/craft-ideas-latest-product-news-from-the-learning-store/";

// archive = a blog category / tag page (its posts come from the same cached list); no archive = the whole blog list
export default async function BlogList({ archive }: { archive?: { name: string; href: string; posts: BlogPost[] } }) {
  const list = await getBlogList(); // posts + page title: one WP call
  const posts = archive?.posts ?? list.posts;
  const TITLE = archive?.name ?? list.title;
  return (
    <PageFrame
      prefix="tls-blog"
      title={
        <>
          {TITLE}{" "}
          <a className="tls-blog__feed" href="/feed/" target="_blank" rel="noopener noreferrer">
            <span className="tls-blog__feed-text">RSS Feed</span>
          </a>
        </>
      }
      crumbs={archive ? [{ name: list.title, href: LIST_HREF }, { name: archive.name, href: archive.href }] : [{ name: TITLE, href: LIST_HREF }]}
    >
      <div className="tls-blog__grid">
        {posts.map((p, i) => {
          const href = `/${p.slug}/`;
          return (
            <article key={p.slug} className="tls-blog__post post type-post">
              <div className="tls-blog__thumb">
                <div className="tls-blog__image">
                  <Link href={href}>
                    <span className="tls-blog__date">{p.day} <em>{p.month}</em></span>
                    <Image src={wpImageOr(p.image)} alt={p.title} width={300} height={225} sizes="300px" loading={i < 4 ? "eager" : "lazy"} />
                  </Link>
                </div>
                <div className="tls-blog__caption">
                  <div className="tls-blog__stats">
                    <span className="tls-blog__author">{p.author}</span>
                    <span className="tls-blog__comment">{p.comments ?? 0}</span>
                    <ViewCount slug={p.slug} className="tls-blog__view" />
                  </div>
                  <div className="tls-blog__name"><Link href={href}>{p.title}</Link></div>
                  <div className="tls-blog__description">{p.excerpt}</div>
                  <div className="tls-blog__button-group">
                    <Link className="tls-blog__btn" href={href}><span className="tls-blog__btn-text">Read More</span></Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="tls-blog__pagination">
        <div className="tls-blog__pagination-left" />
        <div className="tls-blog__pagination-right">Showing 1 to {posts.length} of {posts.length} (1 Pages)</div>
      </div>
    </PageFrame>
  );
}
