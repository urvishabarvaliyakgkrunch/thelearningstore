"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// A link to another page (footer, header, cards ...) opens it at the very top, like the WP site (full page loads).
// Next.js itself only scrolls when the new page is out of view, and then only to the first page element (below the
// sticky header), so after a footer link the short new page showed half-scrolled.
// Left alone: back / forward (Next.js restores the old position), #hash links, and links that change only the
// ?query (shop filters use scroll={false} and keep their place).
// The new page streams in (skeleton, then content) after the address changes, and the browser / Next.js can move the
// scroll again while it does. So the top is kept for a moment (until the page stops changing, at most HOLD_MS) unless
// the visitor scrolls first. html has scroll-behavior: smooth (globals.css): these jumps are instant.
const HOLD_MS = 4000; // a slow page (first visit, slow network) can stream in late; any visitor scroll ends it at once
const QUIET_MS = 300;

function holdTop(): () => void {
  const toTop = () => {
    if (window.scrollY !== 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };
  let done = false;
  let quiet = 0;
  const stop = () => {
    if (done) return;
    done = true;
    observer.disconnect();
    window.clearTimeout(quiet);
    window.clearTimeout(max);
    for (const type of USER_SCROLL) window.removeEventListener(type, stop, true);
  };
  const settle = () => {
    toTop();
    window.clearTimeout(quiet);
    quiet = window.setTimeout(stop, QUIET_MS);
  };
  const observer = new ResizeObserver(settle); // page height changes = new content arrived
  observer.observe(document.body);
  const max = window.setTimeout(stop, HOLD_MS);
  for (const type of USER_SCROLL) window.addEventListener(type, stop, { capture: true, passive: true });
  settle();
  return stop;
}

const USER_SCROLL = ["wheel", "touchstart", "keydown", "mousedown"] as const;

export default function ScrollToTop() {
  const pathname = usePathname();
  const last = useRef(pathname);
  const popped = useRef(false);

  useEffect(() => {
    const onPop = () => {
      popped.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (popped.current) {
      popped.current = false;
      return;
    }
    if (window.location.hash) return;
    return holdTop();
  }, [pathname]);

  return null;
}
