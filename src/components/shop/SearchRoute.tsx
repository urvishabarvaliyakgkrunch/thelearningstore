// src/components/shop/SearchRoute.tsx
import ShopRoute from "./ShopRoute";
import { cleanSearch } from "@/lib/searchTerm";

type Query = Promise<{ [key: string]: string | string[] | undefined }>;

// /search/?s=word (+ /search/page/N/): needs the query, so the whole route streams
export default async function SearchRoute({ page, searchParams }: { page: number; searchParams: Query }) {
  const s = cleanSearch((await searchParams).s);
  return <ShopRoute segments={null} page={page} searchParams={searchParams} bodyClass="search search-results" mode={{ search: s }} />;
}
