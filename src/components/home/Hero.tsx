// src/components/home/Hero.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { wpImage } from "@/lib/wpUrl";
import type { Hero as HeroData } from "@/types/home";

// Big banner on the left, two promo tiles on the right.
// Every image goes through next/image (WebP, q90, sizes below), so the WP host is never asked by the browser.
export default function Hero({ hero }: { hero: HeroData }) {
  return (
    <section className="tls-home-hero">
      <div className="tls-home-hero__grid">
        <div className="tls-home-hero__main">
          {hero.image && <Image className="tls-home-hero__main-bg" src={wpImage(hero.image)} alt="Homepage" width={1370} height={782} sizes="(max-width: 900px) 100vw, 900px" preload fetchPriority="high" />}
          <div className="tls-home-hero__main-content">
            <h1 className="tls-home-hero__title">
              {hero.title.map((line, i) => (
                <span key={line}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))}
            </h1>
            <p className="tls-home-hero__tagline">{hero.tagline}</p>
            <div className="tls-home-hero__buttons">
              {hero.buttons.map((b) => (
                <Link key={b.title} className="tls-home-hero__btn" href={b.href}>{b.title}</Link>
              ))}
            </div>
          </div>
        </div>
        <div className="tls-home-hero__side">
          {hero.tiles.map((t) => (
            <Link key={t.href} className="tls-home-hero__tile" href={t.href}>
              <Image src={wpImage(t.image)} alt={t.alt} width={1264} height={726} sizes="(max-width: 900px) 100vw, 450px" loading="eager" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
