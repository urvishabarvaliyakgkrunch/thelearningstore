// src/components/ui/Skeleton.tsx
// One grey pulsing block (CSS in styles/skeleton.css). Skeleton screens put role="status" + aria-label on their root.
import type { CSSProperties } from "react";

export default function Skeleton({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`tls-skel ${className}`} style={style} />;
}
