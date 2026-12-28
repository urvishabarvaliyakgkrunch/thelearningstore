// src/components/layout/MobileHeader.tsx
import Image from "next/image";
import Link from "next/link";
import type { MenuLink } from "@/types/global";
import type { MenuPanel } from "@/types/home";
import { wpImage } from "@/lib/wpUrl";
import { MinusCircleIcon, PlusCircleIcon, SearchIcon, UserIcon } from "./Icons";
import AuthLabel from "./AuthLabel";
import MobileCartBadge from "./MobileCartBadge";
import SearchForm from "./SearchForm";

const Toggle = () => (
  <>
    <PlusCircleIcon />
    <MinusCircleIcon />
  </>
);

// Mobile bar + the two off-canvas panels (search, menu); opened by HeaderBehavior
export default function MobileHeader({ panels, rightMenu, logo }: { panels: MenuPanel[]; rightMenu: MenuLink[]; logo: { src: string; alt: string } }) {
  return (
    <>
      <div className="kg-header-mobile">
        <div className="kg-top-bar">
          <div className="header-inner kg-top-bar__inner">
            <Link prefetch={false} href="/my-account/" className="kg-top-bar__login">
              <span className="kg-top-bar__login-icon"><UserIcon /></span>
              <AuthLabel label="Login" />
            </Link>
          </div>
        </div>
        <div className="kg-mid-bar">
          <div className="header-inner kg-mid-bar__inner">
            <div className="kg-logo-wrap">
              <Link prefetch={false} href="/" className="kg-logo" title="The Learning Store">
                {logo.src ? <Image src={wpImage(logo.src)} alt={logo.alt} width={240} height={104} sizes="240px" /> : <span>{logo.alt}</span>}
              </Link>
            </div>
            <div className="kg-mid-bar__actions">
              <button type="button" className="kg-menu-trigger" data-kg-off-canvas="kg-main-menu" aria-label="Open menu">
                <span className="kg-menu-icon" />
              </button>
              <button type="button" className="kg-search-trigger" data-kg-off-canvas="kg-search-panel" aria-label="Search">
                <SearchIcon size={19} />
              </button>
              <Link prefetch={false} href="/cart/" className="kg-cart" title="View Cart">
                <span className="kg-cart__icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <MobileCartBadge />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div id="kg-search-panel" className="kg-off-canvas kg-off-canvas-top">
        <div className="kg-off-canvas__head">
          <span className="kg-off-canvas__title">Search</span>
          <button type="button" className="kg-off-canvas-close" data-kg-off-canvas-close aria-label="Close search">&times;</button>
        </div>
        <SearchForm id="tlsSearchMobile" />
      </div>

      <div id="kg-main-menu" className="kg-off-canvas kg-off-canvas-left">
        <div className="kg-off-canvas__head">
          <button type="button" className="kg-off-canvas-close" data-kg-off-canvas-close aria-label="Close menu">&times;</button>
        </div>
        <ul className="kg-mobile-nav">
          <li className="kg-mobile-nav__item kg-mobile-nav__item--cats">
            <button type="button" className="kg-mobile-nav__toggle" data-kg-accordion-toggle="kg-cat-accordion">
              <div className="kg-mobile-nav__toggle-inner">
                <span className="kg-menu-trigger"><span className="kg-menu-icon" /></span>
                <span>Shop by Category</span>
              </div>
              <Toggle />
            </button>
            <ul id="kg-cat-accordion" className="kg-mobile-accordion" hidden>
              {panels.map((p) => {
                const subId = `kg-sub-${p.slug}`;
                return (
                  <li key={p.slug} className="kg-mobile-accordion__item">
                    {p.subs.length > 0 ? (
                      <>
                        <button type="button" className="kg-mobile-accordion__toggle" data-kg-accordion-toggle={subId}>
                          <span>{p.title}</span>
                          <Toggle />
                        </button>
                        <ul id={subId} className="kg-mobile-subaccordion" hidden>
                          {p.subs.map((s) => (
                            <li key={s.href}><Link prefetch={false} href={s.href}>{s.name}</Link></li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <Link prefetch={false} href={p.href} className="kg-mobile-accordion__toggle kg-mobile-accordion__toggle--link">{p.title}</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
          {rightMenu.map((m) => (
            <li key={m.href} className="kg-mobile-nav__item"><Link prefetch={false} href={m.href}>{m.name}</Link></li>
          ))}
          <li className="kg-mobile-nav__item"><Link prefetch={false} href="/">School Account</Link></li>
          <li className="kg-mobile-nav__item"><Link prefetch={false} href="/my-account/"><AuthLabel label="Login" /></Link></li>
        </ul>
      </div>
      <div className="kg-off-canvas-overlay" data-kg-off-canvas-overlay />
    </>
  );
}
