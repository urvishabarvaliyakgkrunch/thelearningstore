// src/components/ui/skeletonStyles.ts
// Tailwind classes of the loading skeletons. Boxes match the real pages (1320px content box incl. 20px side padding).

// Shapes for <Skeleton className={SK.line} />; an inline style (width / margin) still wins over these
export const SK = {
  line: "mx-0 mt-0 mb-[10px] h-[14px]",
  title: "mx-0 mt-0 mb-[14px] h-[34px] w-[min(320px,70%)]",
  crumb: "mx-0 mt-0 mb-[22px] h-3 w-[180px]",
  btn: "h-9 w-[120px]",
  sq: "aspect-square w-full",
  hero: "min-h-[450px] w-full rounded-none! max-800:min-h-[220px]",
  // A skeleton <main> is as wide as the real page's <main> (the theme limits .site-main to 1140px)
  main: "w-full max-w-none",
  stack: "[&>*+*]:mt-[10px]",
  card: "border border-tls-panel bg-white px-0 pt-0 pb-[14px]",
  cardBody: "px-3 pt-3 pb-0",
  cats: "grid grid-cols-[repeat(6,minmax(0,1fr))] gap-[14px] max-900:grid-cols-[repeat(3,minmax(0,1fr))]",
} as const;

// Content box: "head" = no bottom padding (a sidebar layout follows), "list" = the narrower 1180px cart / list pages
export function skelWrap(variant?: "head" | "list"): string {
  const bottom = variant === "head" ? "pb-0" : "pb-10";
  const width = variant === "list" ? "max-w-[1180px]" : "max-w-[1320px]";
  return `mx-auto my-0 box-border w-full px-5 pt-6 ${bottom} ${width}`;
}

// Product card grid (shop, tag, brand, colour, search, home): 2 columns from 900px down
export function skelGrid(columns: 3 | 4 = 3): string {
  const cols = columns === 4 ? "grid-cols-[repeat(4,minmax(0,1fr))]" : "grid-cols-[repeat(3,minmax(0,1fr))]";
  return `grid ${cols} gap-[18px] max-900:grid-cols-[repeat(2,minmax(0,1fr))]`;
}

// Two columns (cart totals, account menu, product): 2:1 or even, one column from 800px down
export function skelCols(even = false): string {
  const cols = even ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "grid-cols-[minmax(0,2fr)_minmax(0,1fr)]";
  return `grid ${cols} gap-[30px] max-800:grid-cols-[minmax(0,1fr)]`;
}
