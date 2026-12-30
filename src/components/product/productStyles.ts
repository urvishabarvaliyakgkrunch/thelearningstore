// src/components/product/productStyles.ts
// Tailwind class strings of the product page: title, gallery, price / stock / meta block, tags.
// (Cart form + share = productCartStyles.ts, tabs + reviews = productTabsStyles.ts, variation table = variationStyles.ts.)
// Old rules: styles/product.css `.single-product ...` (same look, no pixel moved).

export const P_TITLE =
  "relative mx-0 mt-0 mb-[30px] border-b-[1px] border-b-tls-hair px-0 py-[20px] text-[30px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:absolute after:bottom-[-1px] after:left-0 after:h-[1px] after:w-[100px] after:bg-tls-orange after:content-[''] max-767:mb-[20px] max-767:text-[20px]";

// gallery + summary side by side (one column under 992px)
export const P_TOP = "grid grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] [align-items:start] gap-[28px] max-991:grid-cols-[1fr]";
export const P_SUMMARY = "float-none! m-0! w-full!";

// ---------- gallery (Woo flexslider markup: main image + thumbnail strip) ----------
export const G_BOX = "relative float-none! m-0! flex w-full! flex-row items-start gap-[8px] overflow-hidden max-767:flex-col max-767:gap-[10px]";
export const G_VIEW = "order-[2] min-w-0 flex-auto rounded-[3px] border-[1px] border-solid border-tls-border bg-white";
export const G_WRAP = "order-[2] min-w-0 flex-auto max-767:order-[1] max-767:w-full";
export const G_IMAGE = "h-[570px] bg-white max-575:h-[380px] max-375:h-[300px]";
export const G_LINK = "block h-full w-full";
export const G_IMG = "h-full! w-full! object-contain";
export const G_THUMBS =
  "order-[1] m-0! flex! w-[75px] shrink-0 grow-0 basis-[75px] list-none flex-col gap-[10px] max-767:order-[2] max-767:w-full max-767:basis-auto max-767:flex-row max-767:flex-wrap";
export const G_THUMB = "relative float-none! m-0! w-full! bg-white p-0 max-767:w-[64px]!";
export const thumbImg = (active: boolean) =>
  `rounded-[3px] border-[1px] border-solid object-contain opacity-100! hover:border-tls-blue ${active ? "border-tls-blue" : "border-tls-border"}`;
// "Sale" percent tag + "Out of stock" ribbon on the main image
export const G_ONSALE =
  "top-[10px] right-[10px] left-[unset] flex min-h-[auto] min-w-[45px] items-center justify-center rounded-[3px] bg-tls-orange p-[5px] text-[11px] leading-[1] font-[700] uppercase";
export const G_OOS =
  "pointer-events-none absolute top-0 left-[4px] z-[6] mt-[18px] mr-0 mb-0 ml-0 w-[140px] [transform:translate3d(-28%,40%,0)_rotate(-45deg)] bg-tls-ribbon px-0 py-[7px] text-center text-[11px] leading-[1.2] font-[700] tracking-[0.02em] text-white uppercase";

// ---------- stars + review link row ----------
export const R_ROW = "mx-0 mt-[4px] mb-[14px] flex items-center gap-[10px] text-[13px]";
export const R_STARS = "m-0! text-tls-star [&::before]:text-tls-grey!";
export const R_STARS_FILL = "text-tls-orange";
export const R_LINK = "text-tls-amber underline";

// ---------- price | stock + model/SKU | brand ----------
export const BUY_BOX =
  "mx-0 mt-0 mb-[16px] grid grid-cols-[minmax(110px,150px)_minmax(0,1fr)_auto] grid-rows-[auto_auto] items-center gap-0 border-y-[1px] border-y-tls-rule p-0 max-767:grid-cols-[1fr] max-767:grid-rows-[auto] max-767:gap-[12px] max-767:py-[14px]";
export const PRICE =
  "m-0! block [grid-column:1] [grid-row:1] self-end border-r-[1px] border-r-tls-rule py-0 pr-[22px] pl-0 text-[30px] leading-[1] font-[700] text-tls-orange! max-767:[grid-row:auto] max-767:border-0 max-767:pr-0";
export const PRICE_OLD = "mb-[7px] text-[22px] leading-[1] font-[400] text-tls-grey!";
export const PRICE_NEW = "text-[30px] leading-[1] font-[700] text-tls-orange! no-underline";
export const EX_TAX = "mt-[5px] text-[16px] font-[400] text-tls-grey";

export const META = "m-0 contents border-0 p-0";
export const META_DETAILS =
  "h-full min-w-0 [grid-column:2] [grid-row:1/span_2] self-center border-l-[1px] border-l-tls-rule px-[25px] py-0 max-767:[grid-column:1] max-767:[grid-row:auto] max-767:border-0 max-767:px-0";
export const stockBox = (inStock: boolean) =>
  `mx-0 mt-0 mb-[6px] inline-flex items-center gap-[7px] text-[12px] font-[700] tracking-[0.02em] uppercase ${inStock ? "text-tls-stock" : "text-tls-gold!"}`;
export const stockIcon = (inStock: boolean) =>
  inStock
    ? String.raw`relative inline-flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-none bg-transparent before:text-[13px] before:leading-[1] before:font-[900] before:content-['\f00c'] before:[font-family:'Font_Awesome_6_Free']`
    : String.raw`relative inline-flex h-auto! w-auto! shrink-0 items-center justify-center rounded-none! bg-transparent! before:text-[14px] before:leading-[1] before:font-[900] before:text-tls-gold before:content-['\f05e'] before:[font-family:'Font_Awesome_6_Free']`;
export const META_LIST = "m-0 list-none p-0";
export const META_ITEM =
  "relative m-0 pl-[12px] text-[12px] leading-[1.45] text-tls-text before:absolute before:top-[8px] before:left-0 before:h-[5px] before:w-[5px] before:rounded-[50%] before:bg-tls-text before:content-['']";
export const META_TEXT = "font-[400] text-tls-text";
export const BRAND = "h-full min-w-0 [grid-column:3] [grid-row:1/span_2] self-center p-0 text-center max-767:[grid-column:1] max-767:[grid-row:auto] max-767:border-0 max-767:text-left";
export const BRAND_NO_LOGO = "min-w-[110px]"; // brand name only: the box keeps a width
export const BRAND_LINK =
  "box-border inline-flex h-full flex-col items-center justify-center gap-[4px] border-[1px] border-solid border-tls-box bg-transparent px-[10px] py-[6px] text-tls-amber! no-underline! max-767:items-start";
export const BRAND_LOGO = "block h-[48px] w-auto max-w-[72px] rounded-none border-0 bg-transparent object-contain p-0";
export const BRAND_TEXT = "text-center text-[13px] leading-[1.25] font-[500] text-tls-amber underline max-767:text-left";

// ---------- tags under the product ----------
export const TAGS = "clear-both mt-[14px] mr-0 mb-0 ml-0 flex w-full flex-wrap items-center justify-start gap-[8px] text-[13px] font-[700] text-tls-text";
export const TAGS_LABEL = "shrink-0 grow-0 basis-auto text-[13px] leading-[1.8] font-[700] text-tls-text";
export const TAGS_LIST = "flex flex-wrap items-center gap-[8px]";
export const TAG =
  "m-0 inline-block rounded-[10px] bg-tls-arrow px-[8px] py-0 text-[13px] leading-[1.8] font-[400] text-tls-mist! no-underline! normal-case [transition:background-color_0.2s_ease,color_0.2s_ease] hover:bg-tls-blue hover:text-white! hover:no-underline! focus:bg-tls-blue focus:text-white! focus:no-underline!";
