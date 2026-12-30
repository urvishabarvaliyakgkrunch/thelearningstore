// src/components/shop/ShopView.tsx
// The whole shop / category / search / brand view as ONE remote cache entry per URL (path + known query params):
// a visit is one cache lookup instead of ~10. Inner reads keep their own tags, so /api/revalidate clears this too.
import type { ReactNode } from "react";
import { cacheLife } from "next/cache";
import type { Category } from "@/types/shop";
import { ancestors, buildTree, findByPath, sortByOrder } from "@/lib/categoryTree";
import { plainText, trimWords } from "@/lib/html";
import { getBrandTerms, getCategories, getProducts } from "@/lib/wc";
import { getCollectionData } from "@/lib/wcCollection";
import { listParam, sortedList, toggleHref } from "@/lib/filterUrl";
import { getBrands } from "@/lib/wpBrands";
import { getTagBySlug } from "@/lib/wpTags";
import { getAttrTerm } from "@/lib/wpAttrTerms";
import { getPageTitle } from "@/lib/wpPageTitle";
import { getCategoryOrder, getSearchIds } from "@/lib/wpShop";
import { getShopDataOrThrow, getShopGlobalOrThrow, termInput } from "@/lib/wpShopView";
import { WpBusyError, orFallback } from "@/lib/keepLastGood";
import { guardedShopInput, pastEnd } from "@/lib/shopGuard";
import BrandFilter from "./BrandFilter";
import SubcatFilter, { type SubcatNode } from "./SubcatFilter";
import CategorySlider from "./CategorySlider";
import LoopCard from "./LoopCard";
import ShopBreadcrumb from "./ShopBreadcrumb";
import ShopInfinite from "./ShopInfinite";
import ShopResults from "./ShopResults";
import { shopLayout } from "./shopStyles";
import ShopSidebar from "./ShopSidebar";
import SearchBox from "./SearchBox";
import SortChips, { SORT_LABELS } from "./SortChips";

// mode: category archive (default), search results, one brand, or newest products
export type ShopMode = { search?: string; brandSlug?: string; tagSlug?: string; attr?: { taxonomy: string; slug: string }; newest?: boolean };
// Plain, serializable input (the cache key): only the query params the view reads
// items: only the product cards of this page (infinite scroll "load more"), not the whole view
export type ShopInput = { segments: string[] | null; page: number; sp: Record<string, string>; mode: ShopMode; items?: boolean };
// missing = 404 (unknown category / brand, or a page past the end); the caller calls notFound()
export type ShopView = { missing: true; failed?: boolean } | { missing: false; node: ReactNode };

// Same rules as the WP sidebar: only these roots, hide empty and excluded categories
const ROOTS = ["shop-by-category", "special-offers"];
const EXCLUDED = ["uncategorized", "discount-allowed", "paint-adhesives"];

const num = (v: string | undefined) => (v && Number(v) > 0 ? Number(v) : undefined);

// Never throws. WP busy and no good copy yet = { missing, failed } (the page then shows "Try again").
export function getShopView(input: ShopInput): Promise<ShopView> {
  return orFallback<ShopView>(readShopView(input), { missing: true, failed: true }, "shop view");
}

// WP busy (429, 5xx, a read that came back empty because it failed) THROWS: nothing is cached and the last good copy of this
// view stays (lib/keepLastGood.ts). Caching { failed } here replaced a working category page with "Try again" for minutes.
async function readShopView({ segments, page, sp, mode, items }: ShopInput): Promise<ShopView> {
  "use cache: remote";
  const orderby = sp.orderby ?? (mode.newest ? "date" : undefined);
  const perPage = [25, 50, 75, 100].includes(Number(sp.per_page)) ? Number(sp.per_page) : 50;
  const minPrice = num(sp.min_price);
  const maxPriceQ = num(sp.max_price);
  const inStock = sp.stock === "1";
  const search = mode.search;
  // the only WP page title this view shows: /shop/ or /new-products/ (category, brand, tag, colour and search have their own)
  const titleSlug = mode.newest ? "new-products" : !segments && !mode.brandSlug && !mode.tagSlug && !mode.attr && search === undefined ? "shop" : "";
  // ONE plugin call: categories, order, brands, title, ids, tag / colour, grid, price range (null = a sort it does not do / old plugin: the
  // separate reads below). WP busy: throws, no old reads. Bot-made filters / pages are cleaned first with cached reads (lib/shopGuard.ts)
  const input = (search === undefined || search !== "") && !["title-desc", "model", "model-desc"].includes(orderby ?? "")
    ? await guardedShopInput({ path: segments?.join("/") ?? "", s: search ?? "", brandSlug: mode.brandSlug ?? "", productCat: sp.product_cat ?? "", titleSlug, brand: sortedList(sp.brand), subcat: sortedList(sp.subcat), page, perPage, orderby: orderby ?? "", minPrice: minPrice ?? 0, maxPrice: maxPriceQ ?? 0, inStock, ...termInput(mode), ...(search && sp.type_aws ? { aws: true as const } : {}) }, !!mode.newest)
    : null;
  if (input === "past-end") return pastEnd();
  const data = input ? await getShopDataOrThrow(input) : null;
  const combined = data === "missing" ? null : data;
  // no page call (title-desc / model sort, or an old plugin): the site-wide part (ONE cached call) instead of 4 old reads
  const site = combined ?? (await getShopGlobalOrThrow());
  const g = site === "missing" ? null : site;
  // Everything that does not depend on another read, in parallel
  const [allCats, order, allBrands, brandTerms, wpTitle, tag, attrTerm] = await Promise.all([
    g ? g.cats : getCategories(), g ? g.order : getCategoryOrder(), g ? g.brands : getBrands(),
    // sidebar brands = WP attribute pa_brand (same 24 terms as the WP filter), logos from the product_brand with the same slug
    mode.brandSlug ? Promise.resolve([]) : g ? g.brandTerms : getBrandTerms(),
    combined ? combined.title : titleSlug ? getPageTitle(titleSlug) : Promise.resolve(""),
    !mode.tagSlug ? Promise.resolve(null) : combined ? combined.tag : getTagBySlug(mode.tagSlug),
    !mode.attr ? Promise.resolve(null) : combined ? combined.attrTerm : getAttrTerm(mode.attr.taxonomy, mode.attr.slug),
  ]);
  const cats = sortByOrder(allCats, order).filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i); // no duplicate ids (React keys) // same order as the WP sidebar
  const current = segments ? findByPath(cats, segments) : null;
  // Brand: fixed by the /brand/<slug>/ page. Sidebar choices: ?brand=a,b (brands) and ?subcat=x,y (subcategories), several allowed.
  const brand = mode.brandSlug ? allBrands.find((b) => b.slug === mode.brandSlug) ?? null : null;
  // A WP read that failed returns an empty value: throw (below), never cache it
  let failed = !allCats.length || !Object.keys(order).length || !allBrands.length || (!mode.brandSlug && !brandTerms.length) || (!!titleSlug && !wpTitle);
  if ((segments && !current) || (mode.brandSlug && !brand) || (mode.tagSlug && !tag) || (mode.attr && !attrTerm)) {
    if (failed) throw new WpBusyError("shop view: an empty read");
    cacheLife("hours");
    return { missing: true };
  }
  // the search form's category select (?product_cat=slug) narrows the search, without becoming a category page
  const searchCat = search !== undefined ? cats.find((c) => c.slug === sp.product_cat) ?? null : null;
  const catId = current?.id ?? searchCat?.id;
  // Search = title-only ids from the TLS Shop plugin; without the plugin the Store API search is used
  const ids = search ? (combined ? combined.ids : await getSearchIds(search, catId)) : null;
  if (search && ids === null) failed = true;
  const brandSlugs = listParam(sp.brand);
  const chosenBrands = brandTerms.filter((b) => brandSlugs.includes(b.slug)).map((b) => b.id).sort((a, b) => a - b);
  const subParent = current ?? cats.find((c) => c.slug === "shop-by-category") ?? null;
  const subSlugs = listParam(sp.subcat);
  // like WP (WOOF): a category without sub-categories lists the top-level categories instead
  const hasKids = !!subParent && cats.some((k) => k.parent === subParent.id && k.count > 0 && !EXCLUDED.includes(k.slug));
  // a tag page lists the top-level categories too (WP does the same)
  const fallbackSubs = (!!current && !hasKids) || !!tag;
  const chosenCats = cats.filter((c) => subSlugs.includes(c.slug) && (fallbackSubs || search !== undefined || (subParent && ancestors(cats, c).some((a) => a.id === subParent.id && a.id !== c.id)))).map((c) => c.id).sort((a, b) => a - b);
  const attr = attrTerm ? { taxonomy: attrTerm.taxonomy, id: attrTerm.id } : undefined;
  const scope = { category: catId, brand: brand?.id, tag: tag?.id, attrTerm: attr, brands: chosenBrands.length ? chosenBrands : undefined, categoryIds: chosenCats.length ? chosenCats : undefined, include: ids ?? undefined, search: search && ids === null ? search : undefined };
  // price range / "has products" ignore the sidebar choices, so the filters stay visible after a choice that finds nothing
  const baseScope = { category: catId, brand: brand?.id, tag: tag?.id, attrTerm: attr, include: ids ?? undefined, search: search && ids === null ? search : undefined };
  const noMatch = !!search && ids !== null && ids.length === 0;
  const empty = { items: [], total: 0, totalPages: 0 };
  const noRange = { range: null, categoryIds: [] as number[] };
  // 2 Store API calls: the grid, and the price range (+ for search the categories of all matching products) of the scope
  const [result, collection] = await Promise.all([
    noMatch ? empty : combined ? combined.result : getProducts({ ...scope, page, perPage, orderby, minPrice, maxPrice: maxPriceQ, inStock }),
    noMatch ? noRange : combined ? combined.collection : getCollectionData(baseScope, search !== undefined),
  ]);
  failed ||= ("failed" in result && !!result.failed) || ("failed" in collection && !!collection.failed);
  // a failed read is never shown as "No products", nor cached: throw, the last good copy stays
  if (failed) throw new WpBusyError("shop view: a failed read");
  cacheLife("days");
  // no product in this category = no price / brand filter (like WP)
  const hasProducts = !!collection.range;
  const brands = hasProducts ? brandTerms : [];
  if (page > 1 && result.items.length === 0) return { missing: true };
  if (items) return { missing: false, node: <>{result.items.map((p) => <LoopCard key={p.id} p={p} />)}</> };

  const tree = buildTree(cats.filter((c) => c.count > 0 && !EXCLUDED.includes(c.slug))).filter((n) => ROOTS.includes(n.slug));
  const chain = current ? ancestors(cats, current) : [];
  const noSide = !!(brand || attrTerm); // brand and colour pages have no sidebar; a tag page has one, like WP
  const sliderParent = subParent;
  const sliderCats = search !== undefined || noSide || tag ? [] : cats.filter((c) => sliderParent && c.parent === sliderParent.id && c.count > 0);
  // real lowest / highest price of this category (euro, whole numbers), like WOOF
  // WOOF rounds the EX-VAT price (up for max, down for min), then adds VAT again: 78.00 -> 79, 395.00 -> 397, 19.99 -> 19.
  // collection-data answers ex-VAT; the VAT rate (price / exTax from WooCommerce) is read from a product of the grid.
  const taxed = result.items.find((p) => p.exTax && p.price > 0);
  const rate = taxed?.exTax ? taxed.price / taxed.exTax : 1; // no product with tls-tax on this page: ex-VAT bounds
  const withVat = (exMinor: number, round: (n: number) => number) => round(round(exMinor / 100) * rate);
  const maxPrice = collection.range ? withVat(collection.range.max, Math.ceil) : 0;
  const minBound = collection.range ? Math.min(withVat(collection.range.min, Math.floor), maxPrice) : 0;

  const ok = (c: Category) => c.count > 0 && !EXCLUDED.includes(c.slug);
  const base = brand ? brand.href : tag ? tag.href : attrTerm ? attrTerm.href : search !== undefined ? "/search/" : mode.newest ? "/new-products/" : current ? current.path : "/shop/";
  const subNodeOf = (c: Category): SubcatNode => ({ id: c.id, name: c.name, image: c.image ?? "", href: toggleHref(base, new URLSearchParams(qs), "subcat", c.slug), selected: subSlugs.includes(c.slug), children: cats.filter((k) => k.parent === c.id && ok(k)).map(subNodeOf) });
  const qs = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : []))).toString();
  // Search: sub-categories of the category picked in the search form, else the deepest categories the matching products are in
  const searchSubs = search === undefined ? [] : searchCat ? cats.filter((k) => k.parent === searchCat.id && ok(k)) : collection.categoryIds.flatMap((id) => cats.filter((c) => c.id === id && ok(c) && !ROOTS.includes(c.slug))).sort((a, b) => a.name.localeCompare(b.name));
  const searchLeaves = searchCat ? searchSubs : searchSubs.filter((c) => !searchSubs.some((k) => k.parent === c.id));
  const subNodes = noSide ? [] : search !== undefined ? searchLeaves.map((c) => (searchCat ? subNodeOf(c) : { ...subNodeOf(c), children: [] })) : fallbackSubs ? cats.filter((k) => k.parent === 0 && k.count > 0).map(subNodeOf) : sliderParent ? cats.filter((k) => k.parent === sliderParent.id && ok(k)).map(subNodeOf) : [];
  // /shop/ and /new-products/ headings are the WP page titles
  const shopTitle = wpTitle; // only one of the two is read, see titleSlug
  const newestTitle = wpTitle;
  const title = brand ? brand.name : tag ? tag.name : attrTerm ? attrTerm.name : search !== undefined ? `Search results: “${search}”` : mode.newest ? newestTitle : current ? current.name : shopTitle;

  const crumbs = brand ? [{ name: "Brand", href: "/brands/" }, { name: brand.name }] : attrTerm ? [{ name: "Shop", href: "/shop/" }, { name: attrTerm.attrName }, { name: attrTerm.name }] : tag ? [{ name: `Products tagged “${tag.name}”` }] : search !== undefined ? [{ name: "Shop", href: "/shop/" }, { name: `Search results for “${search}”` }] : mode.newest ? [{ name: newestTitle }] : current ? chain.map((c, i) => ({ name: c.name, href: i < chain.length - 1 ? c.path : undefined })) : [{ name: shopTitle }];

  return { missing: false, node: (
    <main id="main" className="site-main" role="main">
      <ShopBreadcrumb crumbs={crumbs} />
      <header className="woocommerce-products-header">
        <h1 className="woocommerce-products-header__title page-title">{title}</h1>
        {current && plainText(current.description) && (
          <div className="term-description"><p>{plainText(current.description)}</p></div>
        )}
      </header>
      <div className={shopLayout(!noSide)}>
        {!noSide && <ShopSidebar searchTerm={search} tree={tree} current={current} activeIds={(searchCat ? ancestors(cats, searchCat) : chain).map((c) => c.id)} maxPrice={maxPrice} minPrice={minBound} clearHref={search !== undefined ? `${base}?s=${encodeURIComponent(search)}` : base} brandFilter={<BrandFilter brands={brands.map((b) => ({ ...b, image: allBrands.find((x) => x.slug === b.slug)?.image ?? "" }))} active={brandSlugs} base={base} query={new URLSearchParams(qs)} />} subcatFilter={<SubcatFilter nodes={subNodes} />} />}
        <ShopResults
          sig={`${base}|${page}|${qs}`}
          sidebar={!noSide}
          hideToolbar={!hasProducts}
          slider={
            <>{search !== undefined ? (
              <SearchBox sortLabel={SORT_LABELS[sp.orderby ?? ""]} term={search} cats={cats} roots={ROOTS} excluded={EXCLUDED} selected={searchCat?.slug ?? ""} clearHref={`/search/?s=${encodeURIComponent(search)}`} />
            ) : sliderCats.length > 0 ? (
              <CategorySlider
                intro={current ? plainText(current.description) : ""}
                cats={sliderCats.map((c) => ({ id: c.id, name: c.name, path: c.path, image: c.image, desc: trimWords(plainText(c.description), 12) }))}
              />
            ) : null}{search === undefined && <SortChips orderby={sp.orderby ?? ""} clearHref={base} />}</>
          }
        >
          {result.items.length > 0 ? (
            // like WP: scrolling to the end loads the next page into the same grid (the page numbers stay as links)
            <ShopInfinite key={`${base}|${page}|${qs}`} input={{ segments, page, sp, mode }} base={base} totalPages={result.totalPages} query={qs ? `?${qs}` : ""}>
              {result.items.map((p, i) => (
                <LoopCard key={p.id} p={p} priority={i < 4} />
              ))}
            </ShopInfinite>
          ) : (
            <p className="woocommerce-info">{search ? `No products were found for “${search}”.` : "No products were found matching your selection."}</p>
          )}
        </ShopResults>
      </div>
    </main>
  ) };
}
