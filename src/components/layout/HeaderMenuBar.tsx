// src/components/layout/HeaderMenuBar.tsx
import Link from "next/link";
import type { MenuLink } from "@/types/global";
import type { MenuPanel } from "@/types/home";
import MegaMenu from "./MegaMenu";
import SearchForm from "./SearchForm";

// Menu strip: category trigger + mega menu, search, right menu
export default function HeaderMenuBar({ panels, rightMenu }: { panels: MenuPanel[]; rightMenu: MenuLink[] }) {
  return (
    <div className="menu-bar">
      <div className="header-inner menu-bar__inner">
        <div className="menu-row">
          <div className="menu-row__left">
            <div className="main-nav__item main-nav__item--categories" id="catItem">
              <button type="button" className="cat-trigger" id="catTrigger" aria-expanded="false" aria-haspopup="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                </svg>
                <span>Shop by Category</span>
                <svg className="cat-trigger__chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <MegaMenu panels={panels} />
            </div>
          </div>
          <SearchForm id="tlsSearchDesktop" />
          <nav className="main-nav" aria-label="Main">
            <ul className="main-nav__list">
              {rightMenu.map((m) => (
                <li key={m.href} className="menu-item main-nav__item"><Link prefetch={false} href={m.href}>{m.name}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
