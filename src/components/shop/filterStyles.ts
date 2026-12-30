// src/components/shop/filterStyles.ts
// Tailwind class strings of the shop sidebar: category tree, Filter / Clear bar, filter blocks (price slider, in stock, brand logos, subcategory rows).
// Old rules: styles/filters.css, shop.css (kg-shop-cats), product.css (woof overrides).

export const FILTER_TITLE =
  "relative mt-0 mb-0 w-fit pb-[8px] text-[17px] leading-[1.2] font-[400] text-tls-text after:relative after:bottom-0 after:left-0 after:mt-[10px] after:block after:h-[1px] after:w-full after:bg-tls-orange after:content-['']";

// ---------- category tree ----------
export const CATS_LIST = "m-0 list-none p-0";
export const CATS_ROW = "mb-[6px] flex min-h-[23px] items-stretch";
export const catsLink = (depth: number, active: boolean, open: boolean) =>
  `flex grow basis-[0%] items-center leading-[1.3] no-underline hover:text-tls-orange! ${depth > 0 ? "pl-[calc(12px+(var(--kg-cat-depth,1)*12px))] text-[13px]" : "text-[14px]"} ${open ? "font-[600] text-tls-linkblue" : active ? "font-[600] text-tls-cat" : depth > 0 ? "text-tls-dim" : "text-tls-cat"}`;
export const catsToggle = (open: boolean) =>
  `relative cursor-pointer border-0! bg-transparent hover:bg-transparent! focus:bg-transparent! before:absolute before:inset-0 before:m-auto before:text-tls-body before:[transition:transform_0.2s_ease] ${open ? "before:content-['-']" : "before:content-['+']"}`;
export const catsSub = (open: boolean) => `m-0 list-none bg-tls-wash pt-[4px] pr-0 pb-[8px] pl-0${open ? "" : " hidden!"}`;

// ---------- Filter / Clear ----------
export const BAR = "mb-[4px] flex items-center justify-between pb-[10px]";
export const CLEAR = "inline-flex cursor-pointer items-center gap-[6px] rounded-[3px] bg-tls-fdark px-[6px] py-[4px] text-[12px] leading-[1] text-white! no-underline! [transition:background_0.2s_ease] hover:bg-tls-fdark-hover";
export const CLEAR_ICON = "inline-flex h-[14px] w-[14px] items-center justify-center rounded-[50%] bg-[rgba(255,255,255,0.25)] text-[10px]";

// ---------- filter block ----------
export const BOX = "m-0 border-t-[1px] border-t-tls-fline px-0 py-[20px]";
export const boxInner = (closed: boolean, column: boolean) => `${column ? "flex flex-col" : ""}${closed ? " [&>*:not(h4)]:hidden!" : ""}`.trim();
export const boxTitle = (closed: boolean) =>
  `relative m-0 p-0 text-[16px] font-[400] tracking-[0.3px] text-tls-blue uppercase cursor-pointer select-none after:absolute after:top-1/2 after:right-0 after:leading-[1] after:font-[400] after:text-tls-blue after:[transform:translateY(-50%)] ${closed ? "mb-0 after:text-[16px] after:content-['+']" : "mb-[12px] after:text-[33px] after:content-['–']"}`;

// ---------- price ----------
export const RANGE = "relative mx-[6px] mt-[6px] mb-[4px] h-[34px]";
export const RANGE_TRACK = "absolute top-[16px] right-0 left-0 h-[2px] bg-tls-fline";
export const RANGE_BAR = "absolute top-0 bottom-0 left-[var(--lo)] right-[calc(100%-var(--hi))] bg-tls-badge";
export const RANGE_IN =
  "pointer-events-none absolute top-[4px] left-[-6px] m-0 h-[24px] w-[calc(100%+12px)] [appearance:none] bg-transparent [&::-webkit-slider-runnable-track]:h-[24px] [&::-webkit-slider-runnable-track]:bg-none [&::-moz-range-track]:h-[24px] [&::-moz-range-track]:bg-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-[4.5px] [&::-webkit-slider-thumb]:h-[15px] [&::-webkit-slider-thumb]:w-[15px] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-[50%] [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-tls-badge [&::-webkit-slider-thumb]:[-webkit-appearance:none] [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-[15px] [&::-moz-range-thumb]:w-[15px] [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-[50%] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-tls-badge";
export const PRICE_BOX = "order-[1] h-auto pb-[20px]";
export const PRICE_ROW = "mt-[12px] flex items-center gap-[6px]";
export const SR_LABEL = "absolute h-[1px] w-[1px] overflow-hidden whitespace-nowrap [clip:rect(0,0,0,0)]";
export const EURO = "text-[14px] text-tls-ftext";
export const PRICE_INPUT =
  "min-w-0 w-full shrink grow basis-auto rounded-[4px] border-[1px] border-solid border-tls-fborder bg-white px-[8px] py-[7px] text-center text-[14px] [appearance:textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:[-webkit-appearance:none]";
export const STOCK_LABEL = "mx-0 my-[4px] inline-block text-[14px] text-tls-ftext";

// ---------- brands (logo tiles) + subcategories (thumbnail rows) ----------
export const ITEMS = "max-h-[250px] overflow-y-auto";
export const BRAND_LIST = "m-0 flex! list-none flex-wrap gap-x-[4px] gap-y-[6px] p-0";
export const BRAND_ITEM = "group/li relative m-0! flex! flex-wrap items-center p-0! float-none!";
export const BRAND_LINK = "m-0 ml-0! inline-block p-0 leading-[0] no-underline";
export const BRAND_TILE = "relative inline-flex items-center justify-center leading-[0]";
export const brandLogo = (selected: boolean) =>
  `box-content block h-[38px]! w-[38px] cursor-pointer rounded-[4px] border-[2px] border-solid p-[3px] object-contain [transition:border-color_0.2s_ease] group-hover/li:border-tls-badge ${selected ? "border-tls-badge! bg-tls-fsel" : "border-tls-fbox bg-white"}`;
export const SUB_LIST =
  "m-0 max-h-[232px] list-none gap-x-[4px] gap-y-[6px] overflow-y-auto pr-[6px] pl-0 [scrollbar-color:var(--color-tls-scroll)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-[8px] [&::-webkit-scrollbar-thumb]:rounded-[4px] [&::-webkit-scrollbar-thumb]:bg-tls-scroll";
export const SUB_ITEM = "relative m-0! flex! flex-wrap items-center p-0! float-none!";
export const subLink = (selected: boolean) =>
  `ml-0! flex! w-[78%] items-center gap-[8px] px-[4px] py-[6px] text-[16px] leading-[1.25] no-underline hover:text-tls-orange ${selected ? "text-tls-orange" : "text-tls-text"}`;
export const SUB_THUMB = "m-0 h-[38px]! w-[38px] shrink-0 grow-0 basis-auto rounded-[3px] border-[1px] border-solid border-tls-border bg-white object-contain";
export const SUB_OPENER = "flex! w-[17%] cursor-pointer border-0 bg-transparent px-[4px] py-0 text-[20px] leading-[1] text-tls-blue [justify-content:end]";
export const subChildren = (open: boolean) => `m-0 w-full list-none pl-[14px]${open ? "" : " hidden"}`;

// ---------- brand-name tooltip (created by FilterTips) ----------
export const TIP =
  "pointer-events-none fixed z-[999999] box-border hidden rounded-[3px] bg-tls-badge px-[8px] py-[3px] text-[11px] leading-[1.2] font-[400] tracking-[0.01em] whitespace-nowrap text-white opacity-0 invisible [transform:translateZ(0)] after:absolute after:top-full after:left-[var(--kg-tip-arrow-x,50%)] after:border-[3px] after:border-solid after:border-transparent after:border-t-tls-badge after:[transform:translateX(-50%)] after:content-['']";
export const TIP_VISIBLE = ["block!", "opacity-100!", "visible!"];
