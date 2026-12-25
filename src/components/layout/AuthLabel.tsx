// src/components/layout/AuthLabel.tsx
"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");
const name = () => decodeURIComponent(document.cookie.split("; ").find((c) => c.startsWith("tls_user_name="))?.slice(14) ?? "");
const snap = () => (loggedIn() ? `in:${name()}` : "out");

// The header is cached for everyone, so it cannot read the session. A plain flag cookie (no secret) tells the browser.
// Server and first paint show "Login"; after hydration a logged-in visitor sees "My account".
export default function AuthLabel({ label }: { label: string }) {
  const on = useSyncExternalStore(subscribe, snap, () => "out");
  return <>{on === "out" ? label : on.length > 3 ? `Hi, ${on.slice(3)}` : "My account"}</>;
}
