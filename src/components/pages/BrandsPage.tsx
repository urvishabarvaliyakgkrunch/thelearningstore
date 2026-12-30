// src/components/pages/BrandsPage.tsx
import Image from "next/image";
import NavLink from "@/components/layout/NavLink";
import { groupByLetter } from "@/lib/wpBrands";
import { getBrandsPage } from "@/lib/wpBrandsPage";
import { wpImageOr } from "@/lib/wpUrl";
import PageFrame from "./PageFrame";
import { BR_CARD, BR_CARD_IMG, BR_CARD_NAME, BR_GRID, BR_INDEX, BR_INDEX_LABEL, BR_INDEX_LETTERS, BR_INDEX_LINK, BR_ITEM, BR_LETTER } from "./pageStyles";

// A-Z brand index + logo grid per letter (brands from WP)
export default async function BrandsPage() {
  const { brands, heading, failed } = await getBrandsPage(); // one WP call cold (brands + heading + title)
  // WP / host busy: error, so the CDN keeps the last good brands page (at build: made empty, short-lived)
  if (failed && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("Brands temporarily unavailable");
  const groups = groupByLetter(brands);
  return (
    <PageFrame prefix="tls-brands" title={heading} crumbs={[{ name: "Brand", href: "/brands/" }]}>
      <div className={`tls-brands__index ${BR_INDEX}`}>
        <strong className={`tls-brands__index-label ${BR_INDEX_LABEL}`}>Brand Index:</strong>
        <p className={`tls-brands__index-letters ${BR_INDEX_LETTERS}`}>
          {groups.map((g) => (
            <a key={g.letter} className={`tls-brands__index-link ${BR_INDEX_LINK}`} href={`#tls-brand-${g.letter}`}>{g.letter}</a>
          ))}
        </p>
      </div>
      {groups.map((g) => (
        <div key={g.letter}>
          <h2 id={`tls-brand-${g.letter}`} className={`tls-brands__letter ${BR_LETTER}`}>{g.letter}</h2>
          <div className={`tls-brands__grid ${BR_GRID}`}>
            {g.items.map((b) => (
              <div key={b.href} className={`tls-brands__item ${BR_ITEM}`}>
                <NavLink className={`tls-brands__card ${BR_CARD}`} href={b.href}>
                  <Image className={`tls-brands__card-img ${BR_CARD_IMG}`} src={wpImageOr(b.image)} alt={b.name} width={135} height={136} sizes="135px" />
                  <span className={`tls-brands__card-name ${BR_CARD_NAME}`}>{b.name}</span>
                </NavLink>
              </div>
            ))}
          </div>
        </div>
      ))}
    </PageFrame>
  );
}
