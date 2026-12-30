"use client";
// src/app/product/[slug]/error.tsx
// A product that is not cached yet, while the WP host rate-limits our server (429 for 15-20 s), cannot be read: the page throws.
// Instead of a dead "Something went wrong", the visitor sees "busy" and the page asks again by itself, later each time
// (15 s, 30 s, 60 s: one WP call each, past the host's block), only while the tab is visible. After 3 tries: the button only.
// The tries are counted per address in sessionStorage (the error page mounts again after each failed try), reset after 5 min.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import ErrorPage from "@/components/pages/ErrorPage";

const DELAYS = [15, 30, 60];
const RESET_MS = 5 * 60_000;

type Tries = { n: number; at: number };
const keyOf = (path: string) => `tls-retry:${path}`;

function readTries(path: string): Tries {
  try {
    const t = JSON.parse(sessionStorage.getItem(keyOf(path)) ?? "null") as Tries | null;
    return t && Date.now() - t.at < RESET_MS ? t : { n: 0, at: 0 };
  } catch {
    return { n: 0, at: 0 };
  }
}

export default function ProductError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const path = usePathname();
  const [left, setLeft] = useState<number | null>(null); // seconds to the next try, null = no auto try
  // retry may be a new function on each render: kept in a ref so the countdown does not restart every second
  const retryRef = useRef(retry);
  useEffect(() => {
    retryRef.current = retry;
  }, [retry]);

  useEffect(() => {
    const { n } = readTries(path);
    if (n >= DELAYS.length) return;
    let s = DELAYS[n] + 1; // the first tick (1 s) shows the full delay
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return; // a hidden tab does not ask WP
      s -= 1;
      setLeft(s);
      if (s > 0) return;
      clearInterval(id);
      sessionStorage.setItem(keyOf(path), JSON.stringify({ n: n + 1, at: Date.now() }));
      retryRef.current();
    }, 1000);
    return () => clearInterval(id);
  }, [path]);

  const now = () => {
    const { n } = readTries(path);
    sessionStorage.setItem(keyOf(path), JSON.stringify({ n: n + 1, at: Date.now() }));
    retry();
  };

  return (
    <ErrorPage
      title="The shop is busy"
      message={
        left !== null && left > 0
          ? `The shop is very busy right now and could not load this product. We will try again in ${left} seconds.`
          : "The shop is very busy right now and could not load this product. Please try again in a moment."
      }
      action={<button type="button" className="tls-error__btn" onClick={now}>Try again</button>}
    />
  );
}
