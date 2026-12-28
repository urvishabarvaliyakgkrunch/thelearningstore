// src/components/layout/AuthMenu.tsx
"use client";

import NavLink from "./NavLink";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const loggedIn = () => document.cookie.split("; ").some((c) => c === "tls_logged_in=1");

// Top bar login link. The header is cached for everyone, so it cannot read the session: server and first paint show
// the WP link text ("Login"); after hydration a logged-in visitor sees "My Account" (same as the WP site).
export default function AuthMenu({ label, href }: { label: string; href: string }) {
  const isIn = useSyncExternalStore(subscribe, loggedIn, () => false);
  return isIn ? <NavLink href="/my-account/">My Account</NavLink> : <NavLink href={href}>{label}</NavLink>;
}
