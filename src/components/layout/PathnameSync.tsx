// src/components/layout/PathnameSync.tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { setPathname } from "@/lib/pathnameStore";

// Renders nothing; tells pathnameStore the page path (put it inside <Suspense fallback={null}>)
export default function PathnameSync() {
  const pathname = usePathname();
  useEffect(() => setPathname(pathname), [pathname]);
  return null;
}
