// src/components/shop/ShopPagination.tsx
import Link from "@/components/layout/SkelLink";

type Props = { base: string; page: number; totalPages: number; query: string };

// Woo-style numbers: 1 2 3 4 … 6 7 8 →  (URL: /base/page/N/)
export default function ShopPagination({ base, page, totalPages, query }: Props) {
  if (totalPages < 2) return null;
  const href = (n: number) => `${base}${n > 1 ? `page/${n}/` : ""}${query}`;
  const nums = new Set<number>([1, 2, 3, 4, totalPages - 2, totalPages - 1, totalPages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages));
  const sorted = [...nums].sort((a, b) => a - b);
  const items: (number | "dots")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) items.push("dots");
    items.push(n);
  });
  return (
    <nav className="woocommerce-pagination" aria-label="Product Pagination">
      <ul className="page-numbers">
        {page > 1 && <li><Link className="prev page-numbers" href={href(page - 1)}>←</Link></li>}
        {items.map((n, i) =>
          n === "dots" ? (
            <li key={`d${i}`}><span className="page-numbers dots">…</span></li>
          ) : n === page ? (
            <li key={n}><span aria-label={`Page ${n}`} aria-current="page" className="page-numbers current">{n}</span></li>
          ) : (
            <li key={n}><Link aria-label={`Page ${n}`} className="page-numbers" href={href(n)}>{n}</Link></li>
          ),
        )}
        {page < totalPages && <li><Link className="next page-numbers" href={href(page + 1)}>→</Link></li>}
      </ul>
    </nav>
  );
}
