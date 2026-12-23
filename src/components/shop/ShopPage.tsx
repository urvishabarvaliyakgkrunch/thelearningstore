// src/components/shop/ShopPage.tsx
import { ancestors, buildTree, findByPath } from "@/lib/categoryTree";
import { plainText } from "@/lib/html";
import { getCategories, getProducts } from "@/lib/wc";
import CategorySlider from "./CategorySlider";
import LoopCard from "./LoopCard";
import ShopBreadcrumb from "./ShopBreadcrumb";
import ShopPagination from "./ShopPagination";
import ShopResults from "./ShopResults";
import ShopSidebar from "./ShopSidebar";
import { notFound } from "next/navigation";

type Query = { [key: string]: string | string[] | undefined };
type Props = { segments: string[] | null; page: number; searchParams: Promise<Query> };

// Same rules as the WP sidebar: only these roots, hide empty and excluded categories
const ROOTS = ["shop-by-category", "special-offers"];
const EXCLUDED = ["uncategorized", "discount-allowed", "paint-adhesives"];

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => (v && Number(v) > 0 ? Number(v) : undefined);

// /shop/ (segments null) and /product-category/... archive: sidebar + slider + toolbar + grid
export default async function ShopPage({ segments, page, searchParams }: Props) {
  const sp = await searchParams;
  const orderby = first(sp.orderby);
  const perPage = [25, 50, 75, 100].includes(Number(first(sp.per_page))) ? Number(first(sp.per_page)) : 50;
  const minPrice = num(first(sp.min_price));
  const maxPriceQ = num(first(sp.max_price));
  const inStock = first(sp.stock) === "1";

  const cats = await getCategories();
  const current = segments ? findByPath(cats, segments) : null;
  if (segments && !current) notFound();

  const [result, top] = await Promise.all([
    getProducts({ category: current?.id, page, perPage, orderby, minPrice, maxPrice: maxPriceQ, inStock }),
    getProducts({ category: current?.id, perPage: 1, orderby: "price-desc" }),
  ]);
  if (page > 1 && result.items.length === 0) notFound();

  const tree = buildTree(cats.filter((c) => c.count > 0 && !EXCLUDED.includes(c.slug))).filter((n) => ROOTS.includes(n.slug));
  const chain = current ? ancestors(cats, current) : [];
  const sliderParent = current ?? cats.find((c) => c.slug === "shop-by-category") ?? null;
  const sliderCats = cats.filter((c) => sliderParent && c.parent === sliderParent.id);
  const maxPrice = Math.max(1, Math.ceil((top.items[0]?.price ?? 10000) / 100));

  const base = current ? current.path : "/shop/";
  const qs = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : []))).toString();
  const title = current ? current.name : "Shop";

  const crumbs = current ? chain.map((c, i) => ({ name: c.name, href: i < chain.length - 1 ? c.path : undefined })) : [{ name: "Shop" }];

  return (
    <main id="main" className="site-main" role="main">
      <ShopBreadcrumb crumbs={crumbs} />
      <header className="woocommerce-products-header">
        <h1 className="woocommerce-products-header__title page-title">{title}</h1>
        {current && plainText(current.description) && (
          <div className="term-description"><p>{plainText(current.description)}</p></div>
        )}
      </header>
      <div className="kg-shop-layout">
        <ShopSidebar tree={tree} current={current} activeIds={chain.map((c) => c.id)} maxPrice={maxPrice} />
        <ShopResults
          slider={
            sliderCats.length > 0 ? (
              <CategorySlider
                intro={current ? plainText(current.description) : ""}
                cats={sliderCats.map((c) => ({ id: c.id, name: c.name, path: c.path, image: c.image, desc: plainText(c.description) }))}
              />
            ) : null
          }
        >
          {result.items.length > 0 ? (
            <>
              <ul className="products columns-3">
                {result.items.map((p, i) => (
                  <LoopCard key={p.id} p={p} priority={i < 4} />
                ))}
              </ul>
              <ShopPagination base={base} page={page} totalPages={result.totalPages} query={qs ? `?${qs}` : ""} />
            </>
          ) : (
            <p className="woocommerce-info">No products were found matching your selection.</p>
          )}
        </ShopResults>
      </div>
    </main>
  );
}
