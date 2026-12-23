// src/types/blog.ts
export type BlogPost = {
  slug: string;
  title: string;
  day: string;
  month: string;
  image: string;
  heroImage: string;
  excerpt: string;
  author: string;
  views: number;
  category: [string, string] | never[];
  tags: { href: string; name: string }[];
  contentHtml: string;
};
