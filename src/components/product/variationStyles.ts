// src/components/product/variationStyles.ts
// Tailwind class strings of the variable product choice table (qty per row + one Add To Cart), used on the product page.
// Old rules: styles/product.css `.kg-sp-variable-form ...`. The quick view keeps its own CSS (quickview.css) for the same markup.

export const VAR_FORM = "m-0 w-full";
export const VAR_WRAP = "mx-0 mt-[14px] mb-[10px] border-[1px] border-tls-rule bg-white";
export const VAR_TABLE = "m-0 w-full border-collapse";
const TH = "border-b-[1px] border-b-tls-faint bg-tls-light px-[14px] py-[16px] align-middle text-[13px] leading-[1.45] font-[700] text-tls-empty uppercase max-767:px-[10px] max-767:py-[12px]";
const TD = "border-b-[1px] border-b-tls-faint px-[14px] py-[16px] align-middle text-[14px] leading-[1.45] max-767:px-[10px] max-767:py-[12px]";
export const TH_QTY = `${TH} w-[90px] text-center`;
export const TH_NAME = TH;
export const TH_PRICE = `${TH} w-[120px] text-right`;
export const TD_QTY = `${TD} w-[90px] text-center`;
export const TD_NAME = TD;
export const TD_PRICE = `${TD} w-[120px] text-right`;
export const VAR_QTY = "h-[36px] w-[72px] border-[1px] border-tls-edge text-center text-[16px] text-tls-navy [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden";
export const VAR_PRICE = "inline-flex min-w-[60px] items-center justify-center bg-tls-orange px-[10px] py-[6px] font-[700] text-white";
export const VAR_AMOUNT = "no-underline";
export const VAR_CART = "mx-0 mt-0 mb-[14px] flex items-stretch gap-0 border-y-[1px] border-y-tls-skel pt-[12px] pb-[14px] max-767:flex-wrap";
export const VAR_BTN =
  String.raw`inline-flex! min-h-[46px] flex-auto cursor-pointer items-center justify-center gap-[8px] rounded-[2px]! border-0! bg-tls-buy! px-[24px]! py-0! text-[14px]! font-[700]! tracking-[0.02em] text-white! uppercase [box-shadow:none]! before:text-[14px] before:leading-[1] before:font-[900] before:content-['\f07a'] before:[font-family:'Font_Awesome_6_Free'] hover:bg-tls-orange! max-767:w-full`;
