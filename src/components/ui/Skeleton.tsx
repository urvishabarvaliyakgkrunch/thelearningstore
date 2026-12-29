// src/components/ui/Skeleton.tsx
// One grey pulsing block (shapes in ./skeletonStyles). Skeleton screens put role="status" + aria-label on their root.
import type { CSSProperties } from "react";

export default function Skeleton({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`block animate-tls-pulse rounded-[3px] bg-tls-skel motion-reduce:animate-none ${className}`} style={style} />;
}
