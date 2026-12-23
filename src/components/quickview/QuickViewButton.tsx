// src/components/quickview/QuickViewButton.tsx
"use client";

import type { ReactNode } from "react";
import { openQuickView } from "@/store/quickViewStore";
import type { QuickViewData } from "@/types/shop";

type Props = { data: QuickViewData; className: string; children: ReactNode; tooltip?: boolean };

// The magnifier button on a product card
export default function QuickViewButton({ data, className, children, tooltip }: Props) {
  return (
    <button type="button" className={className} data-tooltip={tooltip ? "Quick view" : undefined} aria-label="Quick view" onClick={() => openQuickView(data)}>
      {children}
    </button>
  );
}
