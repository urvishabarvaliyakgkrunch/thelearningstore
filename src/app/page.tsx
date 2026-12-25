// src/app/page.tsx
import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import HomeCategories from "@/components/home/HomeCategories";
import ProductSection from "@/components/home/ProductSection";
import { getHomeCategories } from "@/lib/wpCategoryMenu";
import { getHomePage } from "@/lib/wpHomePage";
import { getHomeProducts } from "@/lib/wpHome";

export const metadata: Metadata = {
  title: "The Learning Store",
  description: "Educational supplies for teachers, crèches and parents.",
};

// WP calls (cold): home ACF 1 GraphQL + sliders 2 Store API; the category grid reuses the layout call
export default async function Home() {
  const [home, categories, products] = await Promise.all([getHomePage(), getHomeCategories(), getHomeProducts()]);
  return (
    <main id="content" className="site-main tls-homepage">
      <Hero hero={home.hero} />
      <HomeCategories categories={categories} />
      <ProductSection variant="topsellers" title={home.topSellersTitle} products={products.topSellers} />
      <ProductSection variant="newproducts" title={home.newProductsTitle} products={products.newProducts} />
    </main>
  );
}
