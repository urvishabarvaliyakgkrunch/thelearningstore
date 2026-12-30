// src/components/cart/SearchSelect.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { SS_DROP, SS_LIST, SS_NONE, SS_PLACEHOLDER, SS_ROOT, SS_ROOT_CHECKOUT, ssBtn, ssOpt, ssSearch } from "./selectStyles";

type Opt = { value: string; label: string };
type Props = { checkout?: boolean; account?: boolean; label: string; value: string; options: Opt[]; placeholder?: string; onChange: (v: string) => void };

// Select2-like dropdown: click opens a list with a search box (no library)
export default function SearchSelect({ checkout = false, account = false, label, value, options, placeholder = "Select…", onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const shown = options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  useEffect(() => {
    list.current?.children[hi]?.scrollIntoView({ block: "nearest" });
  }, [hi, open]);

  const openList = () => { setQ(""); setHi(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true); };
  const pick = (o: Opt) => { onChange(o.value); setOpen(false); };

  return (
    <div className={`kg-ss${open ? " is-open" : ""} ${checkout || account ? SS_ROOT_CHECKOUT : SS_ROOT}`} ref={root}>
      <button type="button" className={`kg-ss__btn ${ssBtn(checkout, open, account)}`} aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => (open ? setOpen(false) : openList())}>
        <span className={current ? "" : `kg-ss__ph ${SS_PLACEHOLDER}`}>{current?.label ?? placeholder}</span>
      </button>
      {open && (
        <div className={`kg-ss__drop ${SS_DROP}`}>
          <input
            autoFocus
            type="text"
            className={`kg-ss__search ${ssSearch(checkout || account)}`}
            aria-label={`Search ${label}`}
            value={q}
            onChange={(e) => { setQ(e.target.value); setHi(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, shown.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); if (shown[hi]) pick(shown[hi]); }
              else if (e.key === "Escape") setOpen(false);
            }}
          />
          <ul className={`kg-ss__list ${SS_LIST}`} role="listbox" ref={list}>
            {shown.length === 0 && <li className={`kg-ss__none ${SS_NONE}`}>No results found</li>}
            {shown.map((o, i) => (
              <li key={o.value} role="option" aria-selected={o.value === value} className={`kg-ss__opt${i === hi ? " is-hi" : ""}${o.value === value ? " is-sel" : ""} ${ssOpt(i === hi, o.value === value)}`} onMouseEnter={() => setHi(i)} onClick={() => pick(o)}>{o.label}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
