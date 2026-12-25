// src/components/account/SubmitButton.tsx
"use client";

import type { ReactNode } from "react";

// Disabled while the action runs (width does not change)
export default function SubmitButton({ pending, name, children, className = "" }: { pending: boolean; name?: string; children: ReactNode; className?: string }) {
  return <button type="submit" name={name} disabled={pending} aria-busy={pending} className={`woocommerce-Button woocommerce-button button ${className}`}>{children}</button>;
}
