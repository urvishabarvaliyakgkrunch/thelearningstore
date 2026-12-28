// src/components/pages/BrandsPage.tsx
import Image from "next/image";
import NavLink from "@/components/layout/NavLink";
import { groupByLetter } from "@/lib/wpBrands";
import { getBrandsPage } from "@/lib/wpBrandsPage";
import { wpImageOr } from "@/lib/wpUrl";
import PageFrame from "./PageFrame";

// A-Z brand index + logo grid per letter (brands from WP)
export default async function BrandsPage() {
  const { brands, heading } = await getBrandsPage(); // one WP call cold (brands + heading + title)
  const groups = groupByLetter(brands);
  return (
    <PageFrame prefix="tls-brands" title={heading} crumbs={[{ name: "Brand", href: "/brands/" }]}>
      <div className="tls-brands__index">
        <strong className="tls-brands__index-label">Brand Index:</strong>
        <p className="tls-brands__index-letters">
          {groups.map((g) => (
            <a key={g.letter} className="tls-brands__index-link" href={`#tls-brand-${g.letter}`}>{g.letter}</a>
          ))}
        </p>
      </div>
      {groups.map((g) => (
        <div key={g.letter}>
          <h2 id={`tls-brand-${g.letter}`} className="tls-brands__letter">{g.letter}</h2>
          <div className="tls-brands__grid">
            {g.items.map((b) => (
              <div key={b.href} className="tls-brands__item">
                <NavLink className="tls-brands__card" href={b.href}>
                  <Image className="tls-brands__card-img" src={wpImageOr(b.image)} alt={b.name} width={135} height={136} sizes="135px" />
                  <span className="tls-brands__card-name">{b.name}</span>
                </NavLink>
              </div>
            ))}
          </div>
        </div>
      ))}
    </PageFrame>
  );
}
