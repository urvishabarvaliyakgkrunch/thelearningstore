// src/components/pages/PageFrame.tsx
import Link from "@/components/layout/SkelLink";
import type { ReactNode } from "react";
import { COL, CONTAINER, TITLE_GAP, TITLE_GAP_BLOG, CRUMB_SMALL, TITLE_SIZE, TITLE_SIZE_BRANDS, CONTAINER_NORMAL, CONTAINER_TALL, TITLE_LINE_LONG, TITLE_LINE_DOWN, TITLE_LINE_SHORT, CRUMB_ITEM, CRUMB_LINK, CRUMB_LIST, CRUMBS, HOME_ICON, MAIN, ROW, SR_ONLY, TITLE, TITLE_TEXT, WRAPPER } from "./pageStyles";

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
    <main id="content" className={`site-main ${p} ${MAIN}`}>
      <div className={`${p}__wrapper ${WRAPPER}`}>
        <h1 className={`${p}__title ${TITLE} ${p === "tls-about-us" || p === "tls-policy" ? TITLE_SIZE : TITLE_SIZE_BRANDS} ${p === "tls-blog" || p === "tls-blog-single" ? TITLE_GAP_BLOG : TITLE_GAP}`}>
          <span className={`${p}__title-text ${TITLE_TEXT}${p !== "tls-about-us" && p !== "tls-policy" ? ` ${TITLE_LINE_DOWN}` : ""}${p === "tls-brands" ? ` ${TITLE_LINE_SHORT}` : ` ${TITLE_LINE_LONG}`}`}>{title}</span>
        </h1>
        <nav className={`${p}__breadcrumbs ${CRUMBS}`} aria-label="Breadcrumb">
          <ul className={`${p}__breadcrumb ${CRUMB_LIST}`}>
            <li className={`${p}__breadcrumb-item ${CRUMB_ITEM}`}>
              <Link className={`${p}__breadcrumb-link ${CRUMB_LINK}${p === "tls-brands" || p === "tls-blog-single" ? ` ${CRUMB_SMALL}` : ""}`} href="/">
                <em className={`fas fa-home ${HOME_ICON}${p === "tls-brands" ? ` ${CRUMB_SMALL}` : ""}`} aria-hidden="true" />
                <span className={`${p}__sr-only ${SR_ONLY}`}>home</span>
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className={`${p}__breadcrumb-item ${CRUMB_ITEM}`}>
                <Link className={`${p}__breadcrumb-link ${CRUMB_LINK}${p === "tls-brands" || p === "tls-blog-single" ? ` ${CRUMB_SMALL}` : ""}`} href={c.href}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={`${p}__container ${CONTAINER}${p === "tls-blog" ? ` ${CONTAINER_TALL}` : ` ${CONTAINER_NORMAL}`}`}>
          <div className={`${p}__row ${ROW}`}>
            <div className={`${p}__col ${COL}`}>{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
