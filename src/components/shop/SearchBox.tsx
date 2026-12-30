// src/components/shop/SearchBox.tsx
// Top of the search results page (same as the WP theme template kg-search-product.php): search field + category + SEARCH button,
// "Products meeting the search criteria" heading and the "Clear All / By text" chips.
import Link from "@/components/layout/SkelLink";
import SearchBoxForm from "./SearchBoxForm";
import type { Category } from "@/types/shop";

type Props = { sortLabel?: string; term: string; cats: Category[]; roots: string[]; excluded: string[]; selected: string; clearHref: string };

// Category options: the two shop roots + their children and grand-children, indented
function options(cats: Category[], excluded: string[], parent: number, depth: number): { slug: string; label: string }[] {
  return cats
    .filter((c) => c.parent === parent && c.count > 0 && !excluded.includes(c.slug))
    .flatMap((c) => [{ slug: c.slug, label: `${"    ".repeat(depth)}${c.name}` }, ...options(cats, excluded, c.id, depth + 1)]);
}

export default function SearchBox({ sortLabel, term, cats, roots, excluded, selected, clearHref }: Props) {
  const list = roots.flatMap((slug) => {
    const root = cats.find((c) => c.slug === slug);
    return root ? [{ slug: root.slug, label: root.name }, ...options(cats, excluded, root.id, 1)] : [];
  });
  return (
    <div className="kg-search-product-wrap">
      <SearchBoxForm term={term}>
        <div className="kg-search-product-row">
          <input key={term} type="search" name="s" className="kg-search-product-input" defaultValue={term} placeholder="Search products…" autoComplete="off" />
          <div className="kg-search-product-select-wrap">
            <select name="product_cat" className="kg-search-product-select" aria-label="Shop by category" defaultValue={selected}>
              <option value="">All Categories</option>
              {list.map((o) => <option key={o.slug} value={o.slug}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" className="kg-search-product-submit">SEARCH</button>
      </SearchBoxForm>
      <h2 className="kg-search-product-results-title"><span className="kg-search-product-results-title-text">Products meeting the search criteria</span></h2>
      <div className="kg-search-chips">
        <Link href={clearHref} className="kg-search-chips__clear">Clear All</Link>
        <span className="kg-search-chips__text">By text: <em>{term}</em></span>
        {sortLabel ? <span className="kg-search-chips__text">orderby: {sortLabel}</span> : null}
      </div>
    </div>
  );
}
