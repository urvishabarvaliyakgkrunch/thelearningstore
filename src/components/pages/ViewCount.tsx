// src/components/pages/ViewCount.tsx
"use client";

import { useEffect, useState } from "react";

// One request for the whole blog list: every card shares the same promise
type Counts = Record<string, number>;
let all: Promise<Counts> | null = null;
const counts = () => (all ??= fetch("/api/blog-views/").then((r) => (r.ok ? (r.json() as Promise<Counts>) : ({} as Counts))).catch(() => ({} as Counts)));

// Blog view counter from WP (plugin). `hit` = count this visit (post page, once per browser session).
// Shows nothing until the number is known, and nothing when the plugin is not installed.
export default function ViewCount({ slug, hit, className, suffix = "" }: { slug: string; hit?: boolean; className: string; suffix?: string }) {
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    const key = `tls_viewed_${slug}`;
    if (hit && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      fetch("/api/blog-views/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }) })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { views?: number } | null) => live && typeof j?.views === "number" && setN(j.views))
        .catch(() => {});
    } else {
      counts().then((c) => live && setN(c[slug] ?? 0));
    }
    return () => {
      live = false;
    };
  }, [slug, hit]);

  return n === null ? null : <span className={className}>{n}{suffix}</span>;
}
