// src/types/home.ts
export type HeroButton = { title: string; href: string };
export type HeroTile = { href: string; image: string; alt: string };
export type Hero = {
  image: string;
  title: string[];
  tagline: string;
  buttons: HeroButton[];
  tiles: HeroTile[];
};
export type HomeCategory = { name: string; href: string; image: string };
export type ProductCardData = {
  id: number;
  name: string;
  href: string;
  image: string;
  price: string;
  sku: string;
  inStock: boolean;
  isNew: boolean;
  description?: string;
  fullImage?: string;
  priceMinor?: number;
  exTaxMinor?: number;
  variable?: boolean;
};
export type HomeData = {
  hero: Hero;
  categories: HomeCategory[];
  topSellers: ProductCardData[];
  newProducts: ProductCardData[];
};
export type MenuLink = { name: string; href: string };
export type MenuPanel = { slug: string; title: string; href: string; subs: MenuLink[] };
