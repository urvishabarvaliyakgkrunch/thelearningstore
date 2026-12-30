// src/components/product/productTabsStyles.ts
// Tailwind class strings of the product page tabs (Description / Additional information / Reviews), the attributes table and the review form.
// The tab panels print WP editor HTML as-is: the plain `p` / first `h2` rules for that HTML stay in styles/product.css.

export const TABS = "mx-0 mt-0 mb-[14px]";
export const TABS_NAV = "mx-0 mt-0 mb-[20px] flex flex-wrap gap-[18px] border-b-0 p-0 max-767:gap-[12px]";
export const tabBtn = (active: boolean) =>
  `cursor-pointer border-0 border-b-[1px] bg-transparent px-0 pt-0 pb-[8px] text-[14px] leading-[1.2] font-[400] uppercase ${active ? "rounded-none border-b-tls-orange text-tls-text" : "border-b-transparent text-tls-muted"}`;
export const TABS_PANELS = "flex!";
export const tabPanel = (active: boolean) => (active ? "block" : "hidden");
export const TAB_TITLE = "hidden"; // the heading is only a label for the panel
export const REVIEWS_BOX = "m-0";

// Additional information table
export const ATTR_TABLE = "mx-0 mt-0 mb-[14px] w-full border-collapse border-[1px] border-tls-rule bg-white";
export const ATTR_TH =
  "w-[28%] border-[1px] border-tls-rule bg-white px-[18px] py-[16px] align-middle text-[14px] leading-[1.45] font-[700] text-tls-text max-767:block max-767:w-full max-767:border-b-0 max-767:pb-[8px]";
export const ATTR_TD =
  "border-[1px] border-tls-rule bg-white px-[18px] py-[16px] align-middle text-[14px] leading-[1.45] text-tls-gold italic max-767:block max-767:w-full max-767:pt-0";
export const ATTR_P = "m-0 text-inherit";
export const ATTR_LINK = "text-tls-gold";

// Review form
export const FIELD = "rounded-[12px] focus:border-[1px] focus:border-solid focus:border-tls-orange focus:outline-none";
export const LABEL = "mb-[7px]";
export const CHECK = "mr-[5px]";
export const SUBMIT = "bg-tls-buy! text-white! hover:bg-tls-orange!";
export const STARS = "flex h-[32px] items-start";
export const STAR_BTN =
  "m-0! h-[24px]! min-h-0! w-[24px]! min-w-0! cursor-pointer rounded-none! border-0! bg-transparent! p-0! leading-[0] text-tls-orange! [box-shadow:none]! focus-visible:[outline:2px_solid_var(--color-tls-blue)] focus-visible:outline-offset-[1px]";
export const starSvg = (on: boolean) => `block h-[24px] w-[24px] stroke-current [stroke-linejoin:round] [stroke-width:1.6] ${on ? "fill-current" : "fill-none"}`;
