// src/components/pages/PageFrame.tsx
import Link from "@/components/layout/SkelLink";
import type { ReactNode } from "react";

export type Crumb = { name: string; href: string };

type Props = {
  prefix: "tls-about-us" | "tls-policy" | "tls-brands" | "tls-blog" | "tls-blog-single";
  title: ReactNode;
  crumbs: Crumb[];
  children: ReactNode;
};

// Shared shell of the WP page templates: title, breadcrumb, container > row > col
export default function PageFrame({ prefix, title, crumbs, children }: Props) {
  const p = prefix;
  return (
    <main id="content" className={`site-main ${p}`}>
      <div className={`${p}__wrapper`}>
        <h1 className={`${p}__title`}>
          <span className={`${p}__title-text`}>{title}</span>
        </h1>
        <nav className={`${p}__breadcrumbs`} aria-label="Breadcrumb">
          <ul className={`${p}__breadcrumb`}>
            <li className={`${p}__breadcrumb-item`}>
              <Link className={`${p}__breadcrumb-link`} href="/">
                <em className="fas fa-home" aria-hidden="true" />
                <span className={`${p}__sr-only`}>home</span>
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className={`${p}__breadcrumb-item`}>
                <Link className={`${p}__breadcrumb-link`} href={c.href}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={`${p}__container`}>
          <div className={`${p}__row`}>
            <div className={`${p}__col`}>{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
