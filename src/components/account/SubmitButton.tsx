// src/components/account/SubmitButton.tsx
"use client";

import type { ReactNode } from "react";

// Disabled while the action runs (width does not change)
import { BTN } from "./accountStyles";
import { submitBtn } from "./guestStyles";

export default function SubmitButton({ pending, name, children, className = "", mt, account }: { pending: boolean; name?: string; children: ReactNode; className?: string; mt?: string; account?: boolean }) {
  return <button type="submit" name={name} disabled={pending} aria-busy={pending} className={`woocommerce-Button woocommerce-button button ${className}${account ? ` ${BTN}` : mt ? ` ${submitBtn(mt)}` : ""}`}>{children}</button>;
}
