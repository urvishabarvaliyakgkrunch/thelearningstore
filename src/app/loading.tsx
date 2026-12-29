// src/app/loading.tsx
// Root fallback. On the home page it is the home skeleton; during a click to another page whose own loading.tsx Next does not know
// yet (links prefetch only on hover), it shows that page type's skeleton instead (components/skeletons/RouteSkeleton.tsx).
import { LastRouteSkeleton } from "@/components/skeletons/RouteSkeleton";

export default function Loading() {
  return <LastRouteSkeleton />;
}
