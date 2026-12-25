// src/components/shop/FilterBox.tsx
"use client";

import { useState, type ReactNode } from "react";

// One sidebar block (WOOF look): blue heading with - / + to collapse. `kind` = the WOOF container class.
export default function FilterBox({ title, kind, children }: { title: string; kind: string; children: ReactNode }) {
  const [closed, setClosed] = useState(false);
  return (
    <div className={`woof_container ${kind}${closed ? " kg-collapsed" : ""}`}>
      <div className="woof_container_inner">
        <h4 onClick={() => setClosed(!closed)}>{title}</h4>
        {children}
      </div>
    </div>
  );
}
