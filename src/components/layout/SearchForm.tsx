// src/components/layout/SearchForm.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import AddingLabel from "@/components/cart/AddingLabel";
import { euro } from "@/lib/html";
import { getPathname, subscribePathname } from "@/lib/pathnameStore";
import { getSearchTerm, subscribeSearchTerm } from "@/lib/searchTermStore";
import { suggestCache, type Answer } from "@/lib/suggestClient";
import { wpImageOr } from "@/lib/wpUrl";
import { addToCart } from "@/store/cartStore";
import { AwsSearchIcon } from "./Icons";
import PathnameSync from "./PathnameSync";
import { skeletonFor, startNav } from "./navPending";

// Answers kept for the whole visit (shared by the desktop + mobile search boxes and the compare popup), so a word is asked only once
const cache = suggestCache;

// Bold the typed words inside a title, like the AWS plugin does
function Highlight({ text, term }: { text: string; term: string }) {
  const words = term.split(" ").filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return <>{text}</>;
  return <>{text.split(new RegExp(`(${words.join("|")})`, "i")).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;
}

// The address as a store: pushState / back / forward (Next calls history itself, popstate covers back / forward)
const onHistory = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};
const currentUrl = () => window.location.pathname + window.location.search;
const urlTerm = (url: string) => (url.startsWith("/search/") ? new URLSearchParams(url.split("?")[1] ?? "").get("s") ?? "" : "");

// Same markup as the AWS plugin search box (and its live result list), so the copied CSS applies
export default function SearchForm({ id }: { id: string }) {
  const router = useRouter();
  const pathname = useSyncExternalStore(subscribePathname, getPathname, () => ""); // set by <PathnameSync> below
  const box = useRef<HTMLDivElement>(null);
  // Like WP: on the search page the box shows the searched word: the one the results page reports (also after a search made
  // there, which changes only ?s=), else the address (first paint). "" on the server and on other pages.
  const url = useSyncExternalStore(onHistory, currentUrl, () => "");
  const pageWord = useSyncExternalStore(subscribeSearchTerm, getSearchTerm, () => "");
  const shown = pathname.startsWith("/search") ? pageWord || urlTerm(url) : "";
  // What the visitor types wins, but only while the same search page (or other page) is on screen
  const at = `${pathname}|${shown}`;
  const [typed, setTyped] = useState<{ value: string; at: string } | null>(null);
  const userTyped = !!typed && typed.at === at;
  const term = userTyped ? typed.value : shown;
  const setTerm = (value: string) => { setTyped({ value, at }); setActive(-1); };
  const [got, setGot] = useState<{ key: string; answer: Answer } | null>(null); // last answer from the server (also a failed one)
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const clean = term.replace(/\s+/g, " ").trim();
  // The word shown from the address is no reason to ask (no live-search call on every search page view), only typing is
  const key = clean.toLowerCase();
  const live = userTyped && clean.length >= 2;
  // a word searched before in this visit shows at once from the browser cache (no API call)
  const answer = live ? cache.get(key) ?? (got?.key === key ? got.answer : null) : null;
  const loading = live && !answer;

  // Ask the server 350ms after the last key; an older answer never replaces a newer one
  useEffect(() => {
    if (!live || cache.has(key)) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search-suggest/?s=${encodeURIComponent(clean)}`, { signal: ctl.signal });
        const data: Answer = res.ok ? ((await res.json()) as Answer) : { items: [], total: 0 };
        if (res.ok) cache.set(key, data); // failed answers are not cached
        setGot({ key, answer: data });
        setActive(-1);
      } catch {
        /* aborted by a newer key press */
      }
    }, 350); // wait for a short pause in typing: fewer search calls to WP (each new word = one WP search)
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [live, key, clean]);

  // Click outside closes the list
  useEffect(() => {
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const items = answer?.items ?? [];
  // the header box is the AWS search, like WP (?type_aws=true); the box on the results page is the title-only one
  const more = `/search/?s=${encodeURIComponent(clean)}&type_aws=true`;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (!open || !items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (e.key === "ArrowDown" ? (a + 1) % items.length : (a <= 0 ? items.length : a) - 1));
    } else if (e.key === "Enter" && active >= 0 && active < items.length) {
      e.preventDefault();
      setOpen(false);
      const k = skeletonFor(items[active].path);
      if (k) { startNav(k); window.scrollTo(0, 0); }
      router.push(items[active].path);
    }
  };

  return (
    <div className="aws-container" data-buttons-order="3" ref={box}>
      <Suspense fallback={null}><PathnameSync /></Suspense>
      <form className={`aws-search-form${term ? " aws-show-clear aws-form-active" : ""}${loading ? " aws-processing" : ""}`} action="/search/" method="get" role="search" onSubmit={(e) => {
        // like a link: no full page reload (the header, cart and caches stay); without JS the form still goes to /search/
        e.preventDefault();
        setOpen(false);
        if (!clean) return;
        startNav("shop");
        window.scrollTo(0, 0);
        router.push(more);
      }}>
        <div className="aws-wrapper">
          <label className="aws-search-label" htmlFor={id}>Search here...</label>
          <input type="search" name="s" id={id} className="aws-search-field" placeholder="Search here..." autoComplete="off" value={term} onChange={(e) => { setTerm(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey} />
          <div className="aws-search-clear" role="button" tabIndex={0} aria-label="Clear search query" onClick={() => { setTerm(""); setOpen(false); box.current?.querySelector("input")?.focus(); }}><span>×</span></div>
          <div className="aws-loader" />
        </div>
        <button type="submit" className="aws-search-btn aws-form-btn" aria-label="Search">
          <span className="aws-search-btn_icon"><AwsSearchIcon /></span>
        </button>
        {open && answer && clean.length >= 2 && (
          <div className={`aws-search-result${items.length ? "" : " aws_no_result"}`} role="listbox">
            <div className="aws_result_scroll">
              <div className="aws_result_inner">
                <div className="aws_results style-inline">
                  {items.map((p, i) => (
                    <div key={p.id} role="option" aria-selected={i === active} className={`aws_result_item${i === active ? " hovered" : ""}`} onMouseEnter={() => setActive(i)}>
                      <Link href={p.path} className="aws_result_link_top" onClick={() => setOpen(false)}>{p.name}</Link>
                      <span className="aws_result_image"><Image src={wpImageOr(p.image)} alt="" width={60} height={60} sizes="60px" /></span>
                      <span className="aws_result_content">
                        <span className="aws_result_head">
                          <span className="aws_result_title"><Highlight text={p.name} term={clean} /></span>
                          <span className="aws_result_price">
                            {p.onSale ? <><del>{euro(p.regularPrice)}</del><ins>{euro(p.price)}</ins></> : euro(p.price)}
                          </span>
                        </span>
                        {!p.inStock && <span className="aws_result_stock out">Out of stock</span>}
                      </span>
                      <span className="tls-aws-result__actions">
                        <Link className="tls-aws-result__btn tls-aws-result__btn--view" href={p.path} title="View Product" aria-label="View Product" onClick={() => setOpen(false)}><i className="fa-solid fa-eye" aria-hidden="true" /></Link>
                        {!p.inStock ? (
                          <span className="tls-aws-result__btn tls-aws-result__btn--cart tls-aws-result__btn--disabled" title="Out of stock" aria-disabled="true"><i className="fa-solid fa-cart-shopping" aria-hidden="true" /></span>
                        ) : p.canAdd ? (
                          <button type="button" className="tls-aws-result__btn tls-aws-result__btn--cart" title="Add to Cart" aria-label="Add to Cart" onClick={() => addToCart(p.id, 1)}><AddingLabel addKey={p.id}><i className="fa-solid fa-cart-shopping" aria-hidden="true" /></AddingLabel></button>
                        ) : (
                          <Link className="tls-aws-result__btn tls-aws-result__btn--cart" href={p.path} title="Select options" aria-label="Select options" onClick={() => setOpen(false)}><i className="fa-solid fa-cart-shopping" aria-hidden="true" /></Link>
                        )}
                      </span>
                    </div>
                  ))}
                  {items.length === 0 && <div className="aws_result_item">Nothing found</div>}
                  {items.length > 0 && <Link href={more} className="aws_result_item aws_search_more" onClick={() => setOpen(false)}>View all results</Link>}
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
