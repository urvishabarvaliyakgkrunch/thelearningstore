// src/components/lists/CompareSearchModal.tsx
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useList } from "@/hooks/useList";
import { fetchSuggest, suggestCache, type Answer } from "@/lib/suggestClient";
import { wpImageOr } from "@/lib/wpUrl";
import { compareStore } from "@/store/listStore";

// Same spinner icon as the quick view (animation + colour come from compare.css .spinner-icon)
const SPINNER = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1zm0 15a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0v-3a1 1 0 0 1 1-1zm10-5a1 1 0 0 1-1 1h-3a1 1 0 1 1 0-2h3a1 1 0 0 1 1 1zM7 12a1 1 0 0 1-1 1H3a1 1 0 1 1 0-2h3a1 1 0 0 1 1 1zm12.07 7.07a1 1 0 0 1-1.41 0l-2.12-2.12a1 1 0 0 1 1.41-1.41l2.12 2.12a1 1 0 0 1 0 1.41zM8.46 8.46a1 1 0 0 1-1.41 0L4.93 6.34a1 1 0 0 1 1.41-1.41l2.12 2.12a1 1 0 0 1 0 1.41zM4.93 19.07a1 1 0 0 1 0-1.41l2.12-2.12a1 1 0 0 1 1.41 1.41l-2.12 2.12a1 1 0 0 1-1.41 0zm10.6-10.61a1 1 0 0 1 0-1.41l2.13-2.12a1 1 0 0 1 1.41 1.41l-2.12 2.12a1 1 0 0 1-1.42 0z"/></svg>';

// Fixed icon size: inside the flex buttons the svg otherwise collapses to width 0
const ICON = { width: 14, height: 14, flexShrink: 0 } as const;

// Search popup of the compare dock (same markup/classes as Addonify): type, press + to add the product to compare
export default function CompareSearchModal({ onClose }: { onClose: () => void }) {
  const ids = useList(compareStore);
  const [term, setTerm] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const clean = term.replace(/\s+/g, " ").trim();

  useEffect(() => input.current?.focus(), []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  // Same pause + shared cache as the header search: fewer calls to WP
  useEffect(() => {
    if (clean.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when the word is too short
      setAnswer(null);
      setLoading(false);
      return;
    }
    const hit = suggestCache.get(clean.toLowerCase());
    if (hit) {
      setAnswer(hit);
      setLoading(false);
      return;
    }
    const ctl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        setAnswer(await fetchSuggest(clean, ctl.signal));
        setLoading(false);
      } catch {
        /* aborted by a newer key press */
      }
    }, 350);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [clean]);

  const items = answer?.items ?? [];
  return (
    <>
      <div id="addonify-compare-search-modal-overlay" onClick={onClose} />
      <div id="addonify-compare-search-modal" role="dialog" aria-modal="true" aria-label="Search products to compare">
        {/* close button sits on the modal's top-right corner (like WP), not inside the padded area */}
        <button type="button" id="addonify-compare-search-close-button" aria-label="Close" onClick={onClose}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" style={ICON}><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" /></svg>
        </button>
        <div className="addonify-compare-search-model-inner">
          <div className="addonify-compare-search-modal-content">
            <input ref={input} type="text"id="addonify-compare-search-query" placeholder="Search here" autoComplete="off" value={term} onChange={(e) => setTerm(e.target.value)} />
            <div id="addonify-compare-search-results" className={loading ? "loading" : ""}>
              {loading && <span className="spinner-icon" role="status" aria-label="Searching" dangerouslySetInnerHTML={{ __html: SPINNER }} />}
              {!loading && items.length > 0 && (
                <ul>
                  {items.map((p) => {
                    const added = ids.includes(p.id);
                    return (
                      <li key={p.id}>
                        <div className="item">
                          {p.image && <Image src={wpImageOr(p.image)} alt="" width={42} height={42} sizes="42px" />}
                          <div className="item-name"><h4 className="product-title">{p.name}</h4></div>
                        </div>
                        <button type="button" className="item-add" aria-label={added ? "Added to compare" : "Add to compare"} disabled={added} style={added ? { opacity: 0.4, cursor: "default" } : undefined} onClick={() => compareStore.toggle(p.id)}>
                          {added ? (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" style={ICON}><path d="M13.485 3.929a.75.75 0 0 1 .086 1.056l-6 7a.75.75 0 0 1-1.12.04l-3-3a.75.75 0 1 1 1.06-1.06l2.43 2.43 5.47-6.38a.75.75 0 0 1 1.074-.086z" /></svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" style={ICON}><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" /></svg>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              {!loading && answer && items.length === 0 && <p style={{ margin: 0, fontSize: 14 }}>Nothing found</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
