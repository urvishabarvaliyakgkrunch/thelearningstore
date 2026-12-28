// src/components/layout/MainFooter.tsx
import Link from "next/link";
import { getGlobal } from "@/lib/wpGlobal";
import { getMenus } from "@/lib/wpMenus";
import NewsletterForm from "./NewsletterForm";

// Link columns (WP menu), newsletter + copyright (ACF options)
export default async function MainFooter() {
  const [{ footer: wp }, { footer: columns }] = await Promise.all([getGlobal(), getMenus()]);
  return (
    <>
      <div className="tls-main-footer">
        <div className="tls-main-footer__inner">
          <div className="tls-main-footer__grid">
            {columns.map((col) => (
              <div key={col.title} className="tls-main-footer__col">
                <h3 className="tls-main-footer__title">{col.title}</h3>
                <ul className="tls-main-footer__links">
                  {col.links.map((l) => (
                    <li key={l.name} className="menu-item">
                      <Link prefetch={false} href={l.href}>{l.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="tls-main-footer__col tls-main-footer__col--newsletter">
              <h3 className="tls-main-footer__title">{wp.newsletterTitle}</h3>
              <p className="tls-main-footer__news-text">{wp.newsletterText}</p>
              <div className="tls-main-footer__form-container">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="tls-copyright">
        <div className="tls-copyright__inner">
          <p className="tls-copyright__text">{wp.copyright}</p>
        </div>
      </div>
    </>
  );
}
