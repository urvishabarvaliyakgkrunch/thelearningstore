"use client";
// src/components/layout/NavLink.tsx
// Link for header / footer / tags / colours / brands: NO prefetch while the page loads (every prefetch of the ~600 menu links would be a billed CDN request),
// but as soon as the visitor shows intent (hover, keyboard focus, finger down) the route's shared App Shell is prefetched ("auto").
// On a click the skeleton of the next page (shop / product) shows at once (NavGate), until the real page arrives.
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { skeletonOnClick } from "./navPending";

export default function NavLink(props: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [intent, setIntent] = useState(false);
  const { onMouseEnter, onFocus, onTouchStart, onClick, ...rest } = props;
  return (
    <Link
      {...rest}
      prefetch={intent ? "auto" : false}
      onMouseEnter={(e) => { setIntent(true); onMouseEnter?.(e); }}
      onFocus={(e) => { setIntent(true); onFocus?.(e); }}
      onTouchStart={(e) => { setIntent(true); onTouchStart?.(e); }}
      onClick={(e) => { onClick?.(e); skeletonOnClick(e, props.href, props.target); }}
    />
  );
}
