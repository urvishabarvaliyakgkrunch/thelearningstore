// src/components/home/ProductSection.tsx
import type { ProductCardData } from "@/types/home";
import ProductCard from "./ProductCard";
import ProductSlider from "./ProductSlider";

type Props = { variant: "topsellers" | "newproducts"; title: string; products: ProductCardData[] };

export default function ProductSection({ variant, title, products }: Props) {
  const isNew = variant === "newproducts";
  return (
    <section className={`tls-home-products tls-home-products--${isNew ? "new" : "topsellers"}`}>
      <div className="tls-home-products__inner">
        {title && <h2 className={`tls-home-products__title${isNew ? " tls-home-new-products__title" : ""}`}>{title}</h2>}
        <ProductSlider variant={variant}>
          {products.map((p, i) => (
            <ProductCard key={p.id} p={p} showNew={isNew} eager={i < 5} />
          ))}
        </ProductSlider>
      </div>
    </section>
  );
}
