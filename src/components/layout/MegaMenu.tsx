// src/components/layout/MegaMenu.tsx
import NavLink from "./NavLink";
import type { MenuPanel } from "@/types/home";

// Left rail button. mm-rail-item / is-active are hooks for HeaderBehavior. Hover < active < focus, like the WP CSS.
const RAIL_ITEM = [
  "mm-rail-item group/rail relative flex w-full cursor-pointer items-center gap-2 border-0 border-l-[3px] border-solid border-l-transparent bg-transparent py-[11px] pr-4 pl-5 text-left font-[family-name:inherit] text-[14px] font-semibold text-tls-ink [transition:background_0.12s,color_0.12s]",
  "[&:hover:not(.is-active,:focus)]:bg-[rgba(25,118,188,0.06)] [&:hover:not(.is-active,:focus)]:text-tls-blue-2",
  "[&.is-active]:border-l-tls-blue-2 [&.is-active]:font-bold [&.is-active:not(:focus)]:bg-white [&.is-active:not(:focus)]:text-tls-blue-2 focus:bg-transparent focus:text-tls-ink",
].join(" ");
const RAIL_CHEV =
  "shrink-0 text-tls-muted opacity-0 [transform:translateX(-4px)] transition-all duration-150 ease-[ease] group-hover/rail:text-tls-blue-2 group-hover/rail:opacity-100 group-hover/rail:[transform:translateX(0)] group-[.is-active]/rail:text-tls-blue-2 group-[.is-active]/rail:opacity-100 group-[.is-active]/rail:[transform:translateX(0)]";

const Chev = () => (
  <svg className={RAIL_CHEV} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
    <polyline points="9 6 15 12 9 18" />
  </svg>
);

// "Shop by Category" dropdown: left rail + one panel per category (opened by HeaderBehavior)
export default function MegaMenu({ panels }: { panels: MenuPanel[] }) {
  return (
    <div className="absolute top-full right-0 left-0 z-60 pt-0" id="catMega" hidden>
      <div id="mmBackdrop" aria-hidden="true" />
      <div className="pointer-events-none relative z-60 flex justify-center px-6 py-0 [&>*]:pointer-events-auto">
        <div className="grid w-full max-w-[1392px] animate-mm-slide grid-cols-[320px_1fr] overflow-hidden rounded-b-[14px] border border-t-0 border-tls-line bg-white [box-shadow:0_24px_60px_-16px_rgba(13,69,112,0.22),0_8px_20px_-8px_rgba(13,69,112,0.12)]" role="dialog" aria-label="Shop by category">
          <div className="flex max-h-[560px] flex-col border-r border-tls-line bg-tls-rail">
            <div className="flex items-center gap-2 border-b border-tls-line bg-white px-[14px] pt-[14px] pb-[10px] [&_svg]:shrink-0 [&_svg]:text-tls-muted">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input type="text" className="w-full border-none bg-transparent px-[2px] py-px font-[family-name:inherit] text-[13px] text-tls-ink outline-none" id="catFilter" placeholder="Filter categories..." aria-label="Filter categories" />
            </div>
            <ul className="m-0 flex-1 list-none overflow-y-auto px-0 py-[6px] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-thumb]:rounded-[3px] [&::-webkit-scrollbar-thumb]:bg-tls-thumb" id="catList" role="menu">
              {panels.map((p) => (
                <li key={p.slug}>
                  <button type="button" role="menuitem" className={RAIL_ITEM} data-mm-target={`panel-${p.slug}`} data-mm-name={p.title.toLowerCase()}>
                    <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{p.title}</span>
                    <Chev />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex max-h-[560px] flex-col overflow-y-auto bg-white px-9 py-7">
            {panels.map((p, i) => (
              <div key={p.slug} id={`panel-${p.slug}`} className={i === 0 ? "mm-panel-content animate-mm-panel is-active" : "mm-panel-content animate-mm-panel"} hidden={i !== 0}>
                <div className="mb-5 flex items-end justify-between gap-4 border-b border-tls-divider pb-[18px]">
                  <div>
                    <div className="mb-1 text-[11px] font-bold tracking-[0.1em] text-tls-muted uppercase">Shop by category</div>
                    <h3 className="m-0 text-[24px] font-bold tracking-[-0.01em] text-tls-ink">{p.title}</h3>
                  </div>
                  <NavLink href={p.href} className="inline-flex items-center gap-[6px] rounded-[999px] bg-tls-blue-soft px-[14px] py-2 text-[13px] font-bold whitespace-nowrap text-tls-blue-2 no-underline transition-all duration-150 ease-[ease] hover:bg-tls-blue-2 hover:text-white">View all in {p.title}</NavLink>
                </div>
                <ul className="m-0 grid list-none grid-cols-[repeat(3,1fr)] gap-x-6 gap-y-1 p-0">
                  {p.subs.map((s) => (
                    <li key={s.href}>
                      <NavLink href={s.href} className="group/sub flex items-center gap-[10px] rounded-[6px] px-2 py-[10px] text-[14px] text-tls-ink no-underline transition-all duration-[120ms] ease-[ease] hover:bg-tls-blue-soft hover:pl-3 hover:text-tls-blue-2">
                        <span className="h-[5px] w-[5px] shrink-0 rounded-[50%] bg-tls-blue-2 opacity-40 transition-all duration-150 ease-[ease] group-hover/sub:opacity-100 group-hover/sub:[transform:scale(1.5)]" />
                        <span>{s.name}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
