// src/components/shop/FilterBox.tsx
"use client";

import { useState, type ReactNode } from "react";
import { BOX, boxInner, boxTitle } from "./filterStyles";

// One sidebar block (WOOF look): blue heading with - / + to collapse. `kind` = the WOOF container class.
export default function FilterBox({ title, kind, children, column = false }: { title: string; kind: string; children: ReactNode; column?: boolean }) {
  const [closed, setClosed] = useState(false);
  return (
    <div className={`woof_container ${kind}${closed ? " kg-collapsed" : ""} ${BOX}`}>
      <div className={`woof_container_inner ${boxInner(closed, column)}`}>
        <h4 className={boxTitle(closed)} onClick={() => setClosed(!closed)}>{title}</h4>
        {children}
      </div>
    </div>
  );
}
