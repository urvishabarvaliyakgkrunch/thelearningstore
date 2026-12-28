// src/components/home/HomeCategories.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { wpImageOr } from "@/lib/wpUrl";
import type { HomeCategory } from "@/types/home";

export default function HomeCategories({ categories }: { categories: HomeCategory[] }) {
  return (
    <section className="tls-home-categories">
      <div className="tls-home-categories__inner">
        <div className="tls-home-categories__grid">
          {categories.map((c) => (
            <Link key={c.href} className="tls-home-categories__item" href={c.href}>
              <span className="tls-home-categories__image">
                <Image src={wpImageOr(c.image)} alt={c.name} width={420} height={420} sizes="(max-width: 760px) 50vw, 170px" />
              </span>
              <span className="tls-home-categories__name">{c.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
