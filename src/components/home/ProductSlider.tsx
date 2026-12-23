// src/components/home/ProductSlider.tsx
"use client";

import { useEffect, useRef } from "react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import Swiper from "swiper";
import type { ReactNode } from "react";

type Props = { variant: "topsellers" | "newproducts"; children: ReactNode };

// Same breakpoints as the WP kg-custom.js
const BREAKPOINTS = {
  topsellers: { 320: { slidesPerView: 2, spaceBetween: 10 }, 471: { slidesPerView: 3, spaceBetween: 20 }, 761: { slidesPerView: 4, spaceBetween: 20 }, 1301: { slidesPerView: 7, spaceBetween: 20 } },
  newproducts: { 471: { slidesPerView: 2, spaceBetween: 10 }, 761: { slidesPerView: 3, spaceBetween: 20 }, 1101: { slidesPerView: 4, spaceBetween: 20 } },
};

export default function ProductSlider({ variant, children }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrap.current || !el.current) return;
    const swiper = new Swiper(el.current, {
      modules: [Autoplay, Navigation, Pagination],
      slidesPerView: 1,
      spaceBetween: 20,
      speed: 500,
      watchOverflow: true,
      autoplay: { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: { nextEl: wrap.current.querySelector(".swiper-button-next") as HTMLElement, prevEl: wrap.current.querySelector(".swiper-button-prev") as HTMLElement },
      pagination: { el: dots.current, clickable: true },
      breakpoints: BREAKPOINTS[variant],
    });
    return () => {
      swiper.destroy();
    };
  }, [variant]);

  return (
    <div className={`tls-${variant}-wrap`} ref={wrap}>
      <div className={`swiper tls-${variant}-swiper`} ref={el}>
        <div className="swiper-wrapper tls-home-products__grid">{children}</div>
        <div className="swiper-pagination tls-home-products__dots" ref={dots} />
      </div>
      <div className="swiper-button-prev" aria-label="Previous" />
      <div className="swiper-button-next" aria-label="Next" />
    </div>
  );
}
