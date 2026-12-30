// src/components/product/ProductPurchase.tsx
import VariationPicker from "@/components/product/VariationPicker";
import { getVariations } from "@/lib/wc";
import type { VariationRow } from "@/types/shop";

// Variable product: table of choices (server reads them once, cached)
export default async function ProductPurchase({ id, inStock, rows: given }: { id: number; inStock: boolean; rows: VariationRow[] | null }) {
  const rows = given ?? (await getVariations(id)) ?? []; // given = from the one-call bundle
  return <VariationPicker rows={rows} inStock={inStock} page />;
}
