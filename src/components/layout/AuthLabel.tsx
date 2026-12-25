// src/components/layout/AuthLabel.tsx
"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");

// The header is cached for everyone, so it cannot read the session. A plain flag cookie (no secret) tells the browser.
// Server and first paint show "Login"; after hydration a logged-in visitor sees "My Account" (same as the WP site, no name).
export default function AuthLabel({ label }: { label: string }) {
  const isIn = useSyncExternalStore(subscribe, loggedIn, () => false);
  return <>{isIn ? "My Account" : label}</>;
}
