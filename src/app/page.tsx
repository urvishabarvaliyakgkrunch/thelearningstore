// src/app/page.tsx
import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import HomeCategories from "@/components/home/HomeCategories";
import ProductSection from "@/components/home/ProductSection";
import home from "@/data/home.json";
import { getHomeCategories, getHomeHero } from "@/lib/wpContent";
import type { HomeData } from "@/types/home";

export const metadata: Metadata = {
  title: "The Learning Store",
  description: "Educational supplies for teachers, crèches and parents.",
};

const data: HomeData = home;

export default async function Home() {
  const [hero, categories] = await Promise.all([getHomeHero(), getHomeCategories()]);
  return (
    <main id="content" className="site-main tls-homepage">
      <Hero hero={hero} />
      <HomeCategories categories={categories} />
      <ProductSection variant="topsellers" title="TOP SELLERS" products={data.topSellers} />
      <ProductSection variant="newproducts" title="New Products" products={data.newProducts} />
    </main>
  );
}
