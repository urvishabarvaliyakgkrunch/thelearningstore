// src/components/layout/MegaMenu.tsx
import Link from "next/link";
import type { MenuPanel } from "@/types/home";

const Chev = () => (
  <svg className="mm-rail-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
    <polyline points="9 6 15 12 9 18" />
  </svg>
);

// "Shop by Category" dropdown: left rail + one panel per category (opened by HeaderBehavior)
export default function MegaMenu({ panels }: { panels: MenuPanel[] }) {
  return (
    <div className="mm-mega" id="catMega" hidden>
      <div className="mm-backdrop" id="mmBackdrop" aria-hidden="true" />
      <div className="mm-anchor">
        <div className="mm-sidebar" role="dialog" aria-label="Shop by category">
          <div className="mm-sidebar-rail">
            <div className="mm-rail-search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input type="text" className="mm-search-input" id="catFilter" placeholder="Filter categories..." aria-label="Filter categories" />
            </div>
            <ul className="mm-rail-list" id="catList" role="menu">
              {panels.map((p) => (
                <li key={p.slug}>
                  <button type="button" role="menuitem" className="mm-rail-item" data-mm-target={`panel-${p.slug}`} data-mm-name={p.title.toLowerCase()}>
                    <span className="mm-rail-name">{p.title}</span>
                    <Chev />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="mm-sidebar-panel">
            {panels.map((p, i) => (
              <div key={p.slug} id={`panel-${p.slug}`} className={`mm-panel-content${i === 0 ? " is-active" : ""}`} hidden={i !== 0}>
                <div className="mm-panel-head">
                  <div>
                    <div className="mm-panel-eyebrow">Shop by category</div>
                    <h3 className="mm-panel-title">{p.title}</h3>
                  </div>
                  <Link prefetch={false} href={p.href} className="mm-panel-viewall">View all in {p.title}</Link>
                </div>
                <ul className="mm-panel-subs">
                  {p.subs.map((s) => (
                    <li key={s.href}>
                      <Link prefetch={false} href={s.href} className="mm-sub-link">
                        <span className="mm-sub-dot" />
                        <span className="mm-sub-name">{s.name}</span>
                      </Link>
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
