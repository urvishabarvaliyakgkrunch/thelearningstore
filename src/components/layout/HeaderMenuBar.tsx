// src/components/layout/HeaderMenuBar.tsx
import NavLink from "./NavLink";
import type { MenuLink } from "@/types/global";
import type { MenuPanel } from "@/types/home";
import MegaMenu from "./MegaMenu";
import SearchForm from "./SearchForm";
import { HEADER_INNER } from "./headerStyles";

// Soft grey-to-white fade behind the menu strip
const BAR = [
  "relative z-3 px-0 pt-[25px] pb-5",
  "before:pointer-events-none before:absolute before:inset-0 before:z-0 before:rounded-[inherit] before:bg-[linear-gradient(0deg,rgba(238,238,238,1)_0%,rgba(255,255,255,1)_100%)] before:content-['']",
  "after:pointer-events-none after:absolute after:top-0 after:z-0 after:h-full after:bg-[linear-gradient(0deg,rgba(238,238,238,1)_0%,rgba(255,255,255,1)_100%)] after:[transition:background-color_.15s_linear,transform_.3s_ease-out] after:content-['']",
].join(" ");
const CAT_TRIGGER = [
  "inline-flex h-[46px] items-center gap-[10px] rounded-lg border border-tls-line bg-white px-[14px] py-3 text-[13px] font-bold tracking-[0.04em] text-tls-ink uppercase transition-all duration-150 ease-[ease]",
  "focus:bg-tls-blue-2 hover:border-tls-blue-2 hover:bg-tls-blue-2 hover:text-white [&.is-open]:border-tls-blue-2 [&.is-open]:bg-tls-blue-2 [&.is-open]:text-white",
].join(" ");

// Menu strip: category trigger + mega menu, search, right menu
export default function HeaderMenuBar({ panels, rightMenu }: { panels: MenuPanel[]; rightMenu: MenuLink[] }) {
  return (
    <div className={BAR}>
      <div className={`${HEADER_INNER} relative min-h-[46px]`}>
        <div className="flex w-full items-center justify-center gap-6">
          <div className="shrink-0">
            <div className="static" id="catItem">
              <button type="button" className={CAT_TRIGGER} id="catTrigger" aria-expanded="false" aria-haspopup="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                </svg>
                <span>Shop by Category</span>
                <svg className="[transition:transform_0.18s_ease] in-[.is-open]:[transform:rotate(180deg)]" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <MegaMenu panels={panels} />
            </div>
          </div>
          <SearchForm id="tlsSearchDesktop" />
          <nav className="min-w-0 justify-self-end" aria-label="Main">
            <ul className="flex flex-wrap items-center justify-end gap-0">
              {rightMenu.map((m) => (
                <li key={m.href}><NavLink className="inline-flex items-center px-[15px] py-[10px] text-[13px] font-bold tracking-[0] whitespace-nowrap text-tls-nav uppercase transition-[color] duration-150 ease-[ease] hover:bg-white" href={m.href}>{m.name}</NavLink></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
