// src/components/shop/FilterTips.tsx
"use client";

import { useEffect } from "react";
import { TIP, TIP_VISIBLE } from "./filterStyles";

// Orange brand-name tooltip above a logo (fixed position, so the scrolling brand box does not clip it)
export default function FilterTips() {
  useEffect(() => {
    const tip = document.createElement("div");
    tip.className = `kg-brand-tip ${TIP}`;
    tip.setAttribute("role", "tooltip");
    document.body.appendChild(tip);
    let cur: HTMLElement | null = null;
    const hide = () => { cur = null; tip.classList.remove("is-visible", ...TIP_VISIBLE); };
    const show = (tile: HTMLElement) => {
      const text = tile.getAttribute("data-kg-tooltip");
      if (!text) return hide();
      cur = tile;
      tip.textContent = text;
      tip.classList.add("is-visible", ...TIP_VISIBLE);
      const r = tile.getBoundingClientRect();
      const left = Math.max(8, Math.min(r.left + r.width / 2 - tip.offsetWidth / 2, window.innerWidth - tip.offsetWidth - 8));
      tip.style.top = `${Math.max(8, r.top - tip.offsetHeight - 10)}px`;
      tip.style.left = `${left}px`;
      tip.style.setProperty("--kg-tip-arrow-x", `${r.left + r.width / 2 - left}px`);
    };
    const over = (e: MouseEvent) => {
      const tile = (e.target as HTMLElement).closest?.<HTMLElement>(".kg-brand-tile");
      if (tile && tile !== cur) show(tile);
      else if (!tile && cur) hide();
    };
    document.addEventListener("mouseover", over);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("mouseover", over);
      window.removeEventListener("scroll", hide, true);
      tip.remove();
    };
  }, []);
  return null;
}
