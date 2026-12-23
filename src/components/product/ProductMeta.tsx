// src/components/product/ProductMeta.tsx
import type { Product } from "@/types/shop";

// Stock + model/SKU block (right of the price)
export default function ProductMeta({ product }: { product: Product }) {
  return (
    <div className="kg-single-product-meta">
      <div className="kg-single-product-meta__details">
        <div className={`kg-single-product-meta__stock ${product.inStock ? "in-stock" : "out-of-stock"}`}>
          <span className="kg-single-product-meta__stock-icon" aria-hidden="true" />
          <span className="kg-single-product-meta__stock-text">{product.inStock ? "IN STOCK" : "OUT OF STOCK"}</span>
        </div>
        {product.sku && (
          <ul className="kg-single-product-meta__list">
            {["Model", "SKU"].map((label) => (
              <li key={label} className="kg-single-product-meta__item">
                <span className="kg-single-product-meta__item-label">{label}:</span> <span className="kg-single-product-meta__item-value">{product.sku}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
