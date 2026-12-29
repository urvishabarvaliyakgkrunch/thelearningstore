// src/components/layout/MobileHeader.tsx
import Image from "next/image";
import NavLink from "./NavLink";
import type { MenuLink } from "@/types/global";
import type { MenuPanel } from "@/types/home";
import { wpImage } from "@/lib/wpUrl";
import { MinusCircleIcon, PlusCircleIcon, SearchIcon, UserIcon } from "./Icons";
import AuthLabel from "./AuthLabel";
import MobileCartBadge from "./MobileCartBadge";
import SearchForm from "./SearchForm";
import { ACC_TOGGLE, HEADER_INNER, MENU_ICON, MENU_ICON_SMALL, MOBILE_LINK, OFF_CANVAS, OFF_CANVAS_CLOSE, OFF_CANVAS_HEAD } from "./headerStyles";

// Plus icon while closed, orange minus while open (the li gets .kg-open from HeaderBehavior). Two groups: the category row and its sub rows.
const CatToggle = () => (
  <>
    <PlusCircleIcon className="h-6 w-6 min-w-6 [&_path]:fill-tls-text group-[.kg-open]/cat:hidden group-[.kg-open]/cat:[&_path]:fill-tls-orange!" />
    <MinusCircleIcon className="hidden h-6 w-6 min-w-6 [&_path]:fill-tls-text group-[.kg-open]/cat:block group-[.kg-open]/cat:[&_path]:fill-tls-orange!" />
  </>
);
const AccToggle = () => (
  <>
    <PlusCircleIcon className="h-6 w-6 min-w-6 [&_path]:fill-tls-text group-[.kg-open]/acc:hidden group-[.kg-open]/acc:[&_path]:fill-tls-orange!" />
    <MinusCircleIcon className="hidden h-6 w-6 min-w-6 [&_path]:fill-tls-text group-[.kg-open]/acc:block group-[.kg-open]/acc:[&_path]:fill-tls-orange!" />
  </>
);
const ICON_BTN = "inline-flex cursor-pointer items-center justify-center border-none bg-transparent p-0";

// Mobile bar + the two off-canvas panels (search, menu); opened by HeaderBehavior
export default function MobileHeader({ panels, rightMenu, logo }: { panels: MenuPanel[]; rightMenu: MenuLink[]; logo: { src: string; alt: string } }) {
  return (
    <>
      <div className="hidden max-1024:block">
        <div className="h-[35px] border-b border-tls-panel bg-white">
          <div className={`${HEADER_INNER} flex h-full items-center justify-between`}>
            <NavLink href="/my-account/" className="block overflow-hidden text-[13px] font-bold text-ellipsis whitespace-nowrap text-tls-grey transition-[color] duration-150 ease-[ease] hover:text-tls-blue">
              <span className="mr-[5px] inline-block h-[15px] w-[15px] align-middle [&_svg]:h-full [&_svg]:w-full"><UserIcon /></span>
              <AuthLabel label="Login" />
            </NavLink>
          </div>
        </div>
        <div className="h-[60px] bg-tls-blue">
          <div className="mx-auto my-0 flex h-full w-full max-w-[1320px] items-center justify-between gap-2 pr-5 pl-0">
            <div className="flex min-w-0 flex-1">
              <NavLink href="/" className="flex max-h-14 items-center justify-center [&_img]:h-auto [&_img]:max-h-14 [&_img]:w-auto [&_img]:max-w-full" title="The Learning Store">
                {logo.src ? <Image src={wpImage(logo.src)} alt={logo.alt} width={240} height={104} sizes="240px" loading="eager" /> : <span>{logo.alt}</span>}
              </NavLink>
            </div>
            <div className="flex shrink-0 items-center gap-[6px]">
              <button type="button" className={`${ICON_BTN} h-9 w-9 shrink-0`} data-kg-off-canvas="kg-main-menu" aria-label="Open menu">
                <span className={MENU_ICON} />
              </button>
              <button type="button" className={`${ICON_BTN} h-[34px] w-[34px] text-white`} data-kg-off-canvas="kg-search-panel" aria-label="Search">
                <SearchIcon size={19} />
              </button>
              <NavLink href="/cart/" className="relative inline-flex h-9 w-9 items-center justify-center rounded-[50%] border border-white text-white transition-[background-color] duration-150 ease-[ease] hover:bg-[rgba(255,255,255,0.15)]" title="View Cart">
                <span className="h-5 w-5" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <MobileCartBadge />
                </span>
              </NavLink>
            </div>
          </div>
        </div>
      </div>

      <div id="kg-search-panel" className={`kg-off-canvas kg-off-canvas-top ${OFF_CANVAS} top-0 right-0 left-0 overflow-visible [transform:translateY(-100%)]`}>
        <div className={OFF_CANVAS_HEAD}>
          <span>Search</span>
          <button type="button" className={OFF_CANVAS_CLOSE} data-kg-off-canvas-close aria-label="Close search">&times;</button>
        </div>
        <SearchForm id="tlsSearchMobile" />
      </div>

      <div id="kg-main-menu" className={`kg-off-canvas ${OFF_CANVAS} top-0 bottom-0 left-0 w-[300px] max-w-[85vw] overflow-y-auto [transform:translateX(-100%)]`}>
        <div className={OFF_CANVAS_HEAD}>
          <button type="button" className={OFF_CANVAS_CLOSE} data-kg-off-canvas-close aria-label="Close menu">&times;</button>
        </div>
        <ul className="px-0 py-[6px]">
          <li className="kg-mobile-nav__item--cats group/cat">
            <button type="button" className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent px-[10px] py-0 font-site text-[16px] font-normal text-tls-text normal-case" data-kg-accordion-toggle="kg-cat-accordion">
              <div className="flex items-center justify-start gap-3">
                <span className="inline-flex h-10 w-5 shrink-0 cursor-pointer items-center justify-center border-none bg-transparent p-0"><span className={MENU_ICON_SMALL} /></span>
                <span>Shop by Category</span>
              </div>
              <CatToggle />
            </button>
            <ul id="kg-cat-accordion" className="px-[10px] py-0" hidden>
              {panels.map((p) => {
                const subId = `kg-sub-${p.slug}`;
                return (
                  <li key={p.slug} className="kg-mobile-accordion__item group/acc border-b border-tls-text [&.kg-open]:border-none">
                    {p.subs.length > 0 ? (
                      <>
                        <button type="button" className={`${ACC_TOGGLE} flex`} data-kg-accordion-toggle={subId}>
                          <span>{p.title}</span>
                          <AccToggle />
                        </button>
                        <ul id={subId} hidden>
                          {p.subs.map((s) => (
                            <li key={s.href}><NavLink className="block border-b border-tls-text py-2 pr-2 pl-10 font-site text-[16px] font-normal text-tls-grey transition-[color] duration-150 ease-[ease] hover:text-tls-blue" href={s.href}>{s.name}</NavLink></li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <NavLink href={p.href} className={`${ACC_TOGGLE} block`}>{p.title}</NavLink>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
          {rightMenu.map((m) => (
            <li key={m.href}><NavLink className={MOBILE_LINK} href={m.href}>{m.name}</NavLink></li>
          ))}
          <li><NavLink className={MOBILE_LINK} href="/">School Account</NavLink></li>
          <li><NavLink className={MOBILE_LINK} href="/my-account/"><AuthLabel label="Login" /></NavLink></li>
        </ul>
      </div>
      <div className="fixed inset-0 z-1000 hidden bg-[rgba(19,38,56,0.45)] [&.kg-open]:block" data-kg-off-canvas-overlay />
    </>
  );
}
