// src/components/home/ProductSection.tsx
import type { ProductCardData } from "@/types/home";
import ProductCard from "./ProductCard";
import ProductSlider from "./ProductSlider";
import { HOME_BAND, HOME_BOX, HOME_TITLE } from "./homeStyles";

type Props = { variant: "topsellers" | "newproducts"; title: string; products: ProductCardData[] };

export default function ProductSection({ variant, title, products }: Props) {
  const isNew = variant === "newproducts";
  return (
    <section className={HOME_BAND}>
      <div className={`${HOME_BOX} px-[60px] max-760:px-5`}>
        {title && <h2 className={`${HOME_TITLE} ${isNew ? "text-[17px]" : "text-[14px]"}`}>{title}</h2>}
        <ProductSlider variant={variant}>
          {products.map((p, i) => (
            <ProductCard key={p.id} p={p} showNew={isNew} eager={i < 5} />
          ))}
        </ProductSlider>
      </div>
    </section>
  );
}
