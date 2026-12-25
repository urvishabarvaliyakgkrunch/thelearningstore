// src/components/layout/HeaderBehavior.tsx
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Mega menu, off-canvas panels, accordions and sticky class. Same logic as the WP tls-header.js,
// attached to the server-rendered markup so the header HTML stays static.
export default function HeaderBehavior() {
  const pathname = usePathname();

  // Any page change (link, back button, search submit) closes the mobile panels
  useEffect(() => {
    document.querySelectorAll(".kg-off-canvas.kg-open, [data-kg-off-canvas-overlay].kg-open").forEach((el) => el.classList.remove("kg-open"));
  }, [pathname]);

  useEffect(() => {
    const off: Array<() => void> = [];
    const on = (t: EventTarget, e: string, fn: EventListener, o?: AddEventListenerOptions) => {
      t.addEventListener(e, fn, o);
      off.push(() => t.removeEventListener(e, fn, o));
    };

    const catItem = document.getElementById("catItem");
    const trigger = document.getElementById("catTrigger");
    const mega = document.getElementById("catMega");
    let timer: ReturnType<typeof setTimeout>;

    if (catItem && trigger && mega) {
      const open = () => {
        clearTimeout(timer);
        mega.hidden = false;
        catItem.classList.add("is-open");
        trigger.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      };
      const close = () => {
        mega.hidden = true;
        catItem.classList.remove("is-open");
        trigger.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      };
      const later = () => {
        clearTimeout(timer);
        timer = setTimeout(close, 180);
      };
      const activate = (item: Element) => {
        const target = item.getAttribute("data-mm-target");
        if (!target) return;
        catItem.querySelectorAll(".mm-rail-item").forEach((b) => b.classList.remove("is-active"));
        catItem.querySelectorAll<HTMLElement>(".mm-panel-content").forEach((p) => {
          const match = p.id === target;
          p.hidden = !match;
          p.classList.toggle("is-active", match);
        });
        item.classList.add("is-active");
      };

      on(catItem, "mouseenter", open);
      on(catItem, "mouseleave", later);
      on(mega, "mouseenter", () => clearTimeout(timer));
      on(mega, "mouseleave", later);
      on(trigger, "click", (e) => {
        e.preventDefault();
        if (mega.hidden) open();
        else close();
      });
      on(document.getElementById("mmBackdrop") ?? catItem, "click", close);
      // a category / sub-category link was clicked: the page changes, so the menu must close (it stays open while the mouse is on it otherwise)
      on(mega, "click", (e) => {
        if ((e.target as Element).closest("a[href]")) close();
      });
      on(document, "keydown", (e) => (e as KeyboardEvent).key === "Escape" && close());
      for (const ev of ["mouseover", "click"]) {
        on(catItem, ev, (e) => {
          const item = (e.target as Element).closest(".mm-rail-item");
          if (item) activate(item);
        });
      }

      const filter = document.getElementById("catFilter") as HTMLInputElement | null;
      if (filter) {
        on(filter, "input", () => {
          const q = filter.value.trim().toLowerCase();
          let first: Element | null = null;
          let activeVisible = false;
          catItem.querySelectorAll<HTMLElement>(".mm-rail-list > li").forEach((li) => {
            const item = li.querySelector(".mm-rail-item");
            const visible = !q || (item?.getAttribute("data-mm-name") ?? "").includes(q);
            li.hidden = !visible;
            if (visible && !first) first = item;
            if (visible && item?.classList.contains("is-active")) activeVisible = true;
          });
          if (!activeVisible && first) activate(first);
        });
      }
    }

    // Off-canvas (mobile search + menu)
    const overlay = document.querySelector("[data-kg-off-canvas-overlay]");
    const closeAll = () => {
      document.querySelectorAll(".kg-off-canvas.kg-open").forEach((el) => el.classList.remove("kg-open"));
      overlay?.classList.remove("kg-open");
    };
    document.querySelectorAll("[data-kg-off-canvas]").forEach((btn) =>
      on(btn, "click", () => {
        closeAll();
        document.getElementById(btn.getAttribute("data-kg-off-canvas") ?? "")?.classList.add("kg-open");
        overlay?.classList.add("kg-open");
      }),
    );
    document.querySelectorAll("[data-kg-off-canvas-close]").forEach((b) => on(b, "click", closeAll));
    // a link inside the mobile menu / search panel was clicked: the page changes, so the panel must close
    document.querySelectorAll(".kg-off-canvas").forEach((p) =>
      on(p, "click", (e) => {
        if ((e.target as Element).closest("a[href]")) closeAll();
      }),
    );
    if (overlay) on(overlay, "click", closeAll);
    on(document, "keydown", (e) => (e as KeyboardEvent).key === "Escape" && closeAll());

    document.querySelectorAll("[data-kg-accordion-toggle]").forEach((t) =>
      on(t, "click", () => {
        const panel = document.getElementById(t.getAttribute("data-kg-accordion-toggle") ?? "");
        const parent = t.closest(".kg-mobile-nav__item--cats, .kg-mobile-accordion__item");
        if (!panel) return;
        const wasOpen = !panel.hidden;
        panel.hidden = wasOpen;
        parent?.classList.toggle("kg-open", !wasOpen);
      }),
    );

    // Sticky header state
    const header = document.querySelector<HTMLElement>(".kg-site-header");
    const sticky = () => {
      if (!header) return;
      const top = parseFloat(getComputedStyle(header).top) || 0;
      header.classList.toggle("is-sticky", header.getBoundingClientRect().top <= top + 1);
    };
    on(window, "scroll", sticky, { passive: true });
    on(window, "resize", sticky);
    sticky();

    return () => {
      clearTimeout(timer);
      off.forEach((fn) => fn());
    };
  }, []);

  return null;
}
