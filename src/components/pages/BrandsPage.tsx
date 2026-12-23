// src/components/pages/BrandsPage.tsx
import Image from "next/image";
import Link from "next/link";
import brands from "@/data/brands.json";
import { wpImage } from "@/lib/wpUrl";
import PageFrame from "./PageFrame";

// A-Z brand index + logo grid per letter
export default function BrandsPage() {
  return (
    <PageFrame prefix="tls-brands" title="Find Your Favorite Brand" crumbs={[{ name: "Brand", href: "/brands/" }]}>
      <div className="tls-brands__index">
        <strong className="tls-brands__index-label">Brand Index:</strong>
        <p className="tls-brands__index-letters">
          {brands.index.map((l) => (
            <a key={l} className="tls-brands__index-link" href={`#tls-brand-${l}`}>{l}</a>
          ))}
        </p>
      </div>
      {brands.groups.map((g) => (
        <div key={g.letter}>
          <h2 id={`tls-brand-${g.letter}`} className="tls-brands__letter">{g.letter}</h2>
          <div className="tls-brands__grid">
            {g.items.map((b) => (
              <div key={b.href} className="tls-brands__item">
                <Link className="tls-brands__card" href={b.href}>
                  <Image className="tls-brands__card-img" src={wpImage(b.image)} alt={b.name} width={135} height={136} sizes="135px" />
                  <span className="tls-brands__card-name">{b.name}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      ))}
    </PageFrame>
  );
}
