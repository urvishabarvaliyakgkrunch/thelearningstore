// src/components/shop/CategorySlider.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Navigation, Pagination } from "swiper/modules";
import Swiper from "swiper";
import { wpImageOr } from "@/lib/wpUrl";

export type SliderCat = { id: number; name: string; path: string; image: string | null; desc: string };

// Subcategory cards (same Swiper settings as the WP theme)
export default function CategorySlider({ intro, cats }: { intro: string; cats: SliderCat[] }) {
  const root = useRef<HTMLElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current || !el.current) return;
    const nav = root.current.querySelector<HTMLElement>(".kg-category-slider__nav");
    const sync = (s: Swiper) => {
      if (nav) nav.hidden = s.isLocked;
      if (dots.current) dots.current.hidden = s.isLocked;
    };
    const swiper = new Swiper(el.current, {
      modules: [Navigation, Pagination],
      slidesPerView: 1, slidesPerGroup: 1, spaceBetween: 0, speed: 500, watchOverflow: true,
      navigation: { nextEl: root.current.querySelector(".kg-category-slider__arrow--next") as HTMLElement, prevEl: root.current.querySelector(".kg-category-slider__arrow--prev") as HTMLElement },
      pagination: { el: dots.current, clickable: true },
      breakpoints: {
        480: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 14 },
        768: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 16 },
        1024: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 15 },
      },
      on: { init: sync, resize: sync, breakpoint: sync, update: sync },
    });
    return () => {
      swiper.destroy();
    };
  }, []);

  return (
    <section className="kg-category-slider" ref={root}>
      <div className="kg-category-slider__head">
        <div className="kg-category-slider__heading">
          <div className="kg-category-slider__intro">{intro && <p>{intro}</p>}</div>
        </div>
        <div className="kg-category-slider__nav">
          <button type="button" className="kg-category-slider__arrow kg-category-slider__arrow--prev swiper-button-prev" aria-label="Previous" />
          <button type="button" className="kg-category-slider__arrow kg-category-slider__arrow--next swiper-button-next" aria-label="Next" />
        </div>
      </div>
      <div className="kg-category-slider__wrap">
        <div className="kg-category-slider__parent-name">subcategory</div>
        <div className="swiper kg-category-slider__swiper" ref={el}>
          <div className="swiper-wrapper">
            {cats.map((c, i) => (
              <div key={c.id} className="swiper-slide">
                <Link className="kg-category-slider__card" href={c.path}>
                  <span className="kg-category-slider__image">
                    <Image src={wpImageOr(c.image)} alt="" width={300} height={300} sizes="300px" loading={i < 4 ? "eager" : "lazy"} /* Swiper lays slides out only after the JS runs: lazy ones waited for it */ />
                  </span>
                  <button type="button" className="kg-category-slider__view-all">View all</button>
                  <span className="kg-category-slider__body">
                    <span className="kg-category-slider__name">{c.name}</span>
                    <span className="kg-category-slider__desc">{c.desc}</span>
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
        <div className="kg-category-slider__dots swiper-pagination" ref={dots} />
      </div>
    </section>
  );
}
