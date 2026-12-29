// src/app/page.tsx
import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import HomeCategories from "@/components/home/HomeCategories";
import ProductSection from "@/components/home/ProductSection";
import { getHomeCategories } from "@/lib/wpCategoryMenu";
import { getHomePage } from "@/lib/wpHomePage";
import { getHomeProducts } from "@/lib/wpHome";
import { HOME_MAIN } from "@/components/home/homeStyles";

export const metadata: Metadata = {
  title: "The Learning Store",
  description: "Educational supplies for teachers, crèches and parents.",
};

// WP calls (cold): home ACF 1 GraphQL + sliders 2 Store API; the category grid reuses the layout call
export default async function Home() {
  const [home, categories, products] = await Promise.all([getHomePage(), getHomeCategories(), getHomeProducts()]);
  // sliders failed (WP / host busy): error, so the CDN keeps the last good home page; at build the page is made without them
  if (products.failed && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("Home products temporarily unavailable");
  return (
    <main id="content" className={HOME_MAIN}>
      <Hero hero={home.hero} />
      <HomeCategories categories={categories} />
      <ProductSection variant="topsellers" title={home.topSellersTitle} products={products.topSellers} />
      <ProductSection variant="newproducts" title={home.newProductsTitle} products={products.newProducts} />
    </main>
  );
}
