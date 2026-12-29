// src/components/layout/MainFooter.tsx
import NavLink from "./NavLink";
import { getGlobal } from "@/lib/wpGlobal";
import { getMenus } from "@/lib/wpMenus";
import NewsletterForm from "./NewsletterForm";
import { FOOTER_INNER, FOOTER_TITLE } from "./footerStyles";

const LINK =
  "inline-block px-0 py-2 text-[16px] leading-6 text-tls-blue no-underline transition-[color] duration-200 ease-[ease] before:mr-[5px] before:inline-block before:h-3 before:w-[7px] before:bg-tls-blue before:align-[-1px] before:content-[''] before:mask-chevron-right";

// Link columns (WP menu), newsletter + copyright (ACF options)
export default async function MainFooter() {
  const [{ footer: wp }, { footer: columns }] = await Promise.all([getGlobal(), getMenus()]);
  return (
    <>
      <div className="mx-0 w-full max-w-full bg-tls-footer px-0 py-[15px] max-760:py-[10px]">
        <div className={FOOTER_INNER}>
          <div className="grid grid-cols-[1fr_1fr_1fr_2fr] gap-5 max-980:grid-cols-[1fr_1fr] max-760:grid-cols-[1fr] max-760:gap-[30px] max-760:p-0">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className={FOOTER_TITLE}>{col.title}</h3>
                <ul className="m-0 list-none p-0">
                  {col.links.map((l) => (
                    <li key={l.name} className="m-0 p-0">
                      <NavLink className={LINK} href={l.href}>{l.name}</NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="max-980:col-[1/-1] max-760:col-auto">
              <h3 className={FOOTER_TITLE}>{wp.newsletterTitle}</h3>
              <p className="m-0 mb-[10px] text-[16px] leading-6 text-tls-grey">{wp.newsletterText}</p>
              <div>
                <NewsletterForm />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-0 w-full max-w-full bg-tls-copyright px-0 pt-5 pb-[15px]">
        <div className={FOOTER_INNER}>
          <p className="m-0 text-[16px] leading-6 text-white">{wp.copyright}</p>
        </div>
      </div>
    </>
  );
}
