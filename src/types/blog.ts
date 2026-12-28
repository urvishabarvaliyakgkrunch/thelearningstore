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
  views?: number; // from the TLS Headless view counter (plugin), hidden when the plugin is missing
  comments?: number;
  category: [string, string] | never[];
  categories: { href: string; name: string }[]; // all of them (blog category archives /category/<slug>/)
  tags: { href: string; name: string }[];
  contentHtml: string;
};
