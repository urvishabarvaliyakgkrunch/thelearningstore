"use client";
// src/components/layout/SkelLink.tsx
// Drop-in for next/link (same props, default prefetch): on a click the skeleton of the next page shows at once (NavGate).
// Used everywhere in the shop instead of next/link; NavLink (header / footer) is the same with prefetch only on hover.
import Link from "next/link";
import type { ComponentProps } from "react";
import { skeletonOnClick } from "./navPending";

export default function SkelLink({ onClick, ...rest }: ComponentProps<typeof Link>) {
  return <Link {...rest} onClick={(e) => { onClick?.(e); skeletonOnClick(e, rest.href, rest.target); }} />;
}
