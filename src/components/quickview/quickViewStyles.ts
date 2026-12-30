// src/components/quickview/quickViewStyles.ts
// Tailwind class strings of the quick view CONTENT (image, title, short text, stock, price, footer bar with quantity / Add to cart / actions).
// The modal frame (overlay, box, close button, scroll, open / close animation, spinner) stays Addonify CSS in styles/quickview.css.

export const TOP = "grid grid-cols-[minmax(260px,1fr)_minmax(280px,1.15fr)] [align-items:start] gap-[28px] pt-[20px] pr-[20px] pb-[10px] pl-[20px] max-767:grid-cols-[1fr] max-767:gap-[16px]";
export const GALLERY = "m-0! float-none! w-full! gap-0!";
export const ONSALE =
  "absolute top-[10px]! right-[10px]! left-auto! z-[5] min-w-0 rounded-[3px] bg-tls-orange! px-[8px] py-[4px] text-[12px]! leading-[1.2] font-[700] text-white! uppercase justify-center";
export const IMG_WRAP = "h-[320px]";
export const IMG_BOX = "h-full";
export const SUMMARY = "m-0! float-none! w-full! p-0!";
export const TITLE =
  "relative mx-0! mt-0! mb-[12px]! p-0! pb-[10px]! text-[22px]! leading-[1.25]! font-[500]! text-(--kg-qv-text)! after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-[''] max-767:text-[18px]!";
const DESC = "relative text-[16px] leading-[1.55]";
export const desc = (open: boolean) => (open ? DESC : `${DESC} max-h-[4.65em] overflow-hidden`);
export const SHOW_MORE = String.raw`mx-auto my-0 inline-flex w-fit cursor-pointer items-center justify-center gap-[6px] rounded-[3px] border-0 bg-tls-blue px-[10px] py-[5px] text-[12px] leading-[1] font-[500] text-white before:text-[11px] before:font-[900] before:[font-family:'Font_Awesome_6_Free'] before:content-['\f107']`;
export const SHOW_LESS = String.raw`mx-auto my-0 inline-flex w-fit cursor-pointer items-center justify-center gap-[6px] rounded-[3px] border-0 bg-tls-blue px-[10px] py-[5px] text-[12px] leading-[1] font-[500] text-white before:text-[11px] before:font-[900] before:[font-family:'Font_Awesome_6_Free'] before:content-['\f106']`;
export const stock = (inStock: boolean) =>
  `mt-0 mr-0 mb-[12px] ml-0 inline-flex items-center gap-[8px] border-b-[1px] border-b-tls-border pb-[20px] text-[12px] font-[700] tracking-[0.04em] uppercase ${inStock ? "text-tls-stock" : "text-tls-gold"}`;
export const stockIcon = (inStock: boolean) => `h-[12px] w-[12px] shrink-0 rounded-[50%] ${inStock ? "bg-tls-stock" : "bg-tls-gold"}`;
export const PRICE = "mx-0! mt-0! mb-[4px]! text-[30px]! font-[700]! text-tls-text! max-767:text-[24px]!";
export const PRICE_OLD = "order-[2] text-[16px]! font-[400]! text-tls-placeholder! opacity-100";
export const PRICE_NEW = "order-[1] font-[700]! text-tls-orange! no-underline";
export const EX_TAX = "mt-0 mr-0 mb-[4px] ml-0 text-[13px] leading-[1.4] text-tls-hint";

// footer bar
export const FOOTER = "sticky bottom-0 z-[1] flex w-full flex-wrap items-stretch gap-[8px] border-t-[1px] border-t-tls-border bg-tls-head pt-[10px] pr-[10px] pb-[10px] pl-[2px] max-767:flex-col";
export const VAR_SLOT = "flex shrink grow basis-auto";
export const FORM = "m-0! flex shrink grow basis-auto flex-wrap items-stretch gap-[8px] bg-transparent p-0! max-767:w-full";
export const QTY_BOX = "relative m-0! box-border inline-flex! h-[42px] float-none! items-stretch border-[1px] border-tls-placeholder bg-white";
export const QTY_INPUT =
  "m-0 block! h-[40px]! w-[52px]! min-w-[52px]! max-w-[52px]! shrink-0! grow-0! basis-[52px]! [appearance:textfield] rounded-none border-0! bg-white px-[4px] py-0 text-center text-[15px] text-tls-text visible! opacity-100!";
export const QTY_NAV = "flex w-[20px] flex-col border-l-[1px] border-l-tls-placeholder";
const NAV_BTN = "m-0 flex flex-[1_1_50%] cursor-pointer items-center justify-center border-0 bg-tls-panel p-0 text-tls-empty";
export const QTY_UP = NAV_BTN;
export const QTY_DOWN = `${NAV_BTN} border-t-[1px]! border-t-tls-placeholder`;
const BTN =
  "m-0! inline-flex! cursor-pointer items-center justify-center gap-[8px] rounded-[3px]! border-0! bg-tls-blue! px-[18px]! py-0! text-[13px]! font-[700]! tracking-[0.04em] text-white! uppercase! [box-shadow:none]! hover:bg-tls-orange! hover:text-white! disabled:pointer-events-none disabled:cursor-not-allowed! disabled:bg-tls-buy-off! disabled:text-white! disabled:opacity-100! disabled:hover:bg-tls-buy-off!";
export const ADD_BTN = String.raw`${BTN} min-h-[44px] shrink grow basis-[178px] before:text-[14px] before:font-[900] before:[font-family:'Font_Awesome_6_Free'] before:content-['\f07a']`;
export const VAR_SLOT_BTN = String.raw`${BTN} min-h-[44px] shrink grow basis-[180px] before:text-[14px] before:font-[900] before:[font-family:'Font_Awesome_6_Free'] before:content-['\f07a']`;
export const ACTIONS = "inline-flex shrink-0 grow-0 basis-auto items-stretch gap-[8px] max-767:w-full max-767:justify-end";
export const ACTION_ITEM = "flex";
const ACT_BTN =
  "m-0! inline-flex! h-[44px]! w-[44px]! min-w-[44px] cursor-pointer items-center justify-center rounded-[3px]! border-0! p-0! text-white! no-underline! [box-shadow:none]! [transition:background_0.2s_ease,color_0.2s_ease]";
export const WISH_BTN = `${ACT_BTN} bg-tls-orange! hover:bg-tls-honey! [&_.woosw-btn-icon]:fill-white! [&_.woosw-btn-icon]:text-[16px] [&_.woosw-btn-icon]:text-white! [&_.woosw-btn-icon::before]:fill-white! [&_.woosw-btn-icon::before]:text-[16px] [&_.woosw-btn-icon::before]:text-white!`;
export const COMPARE_BTN = `${ACT_BTN} bg-tls-blue! hover:bg-tls-gold! [&_.addonify-cp-icon]:h-[18px] [&_.addonify-cp-icon]:w-[18px] [&_.addonify-cp-icon]:fill-white! [&_.addonify-cp-icon]:text-white! [&_.addonify-cp-icon_svg]:h-[18px] [&_.addonify-cp-icon_svg]:w-[18px] [&_.addonify-cp-icon_svg]:fill-white! [&_.addonify-cp-icon_svg]:text-white!`;
export const DETAIL = `${ACT_BTN} min-w-[44px] bg-tls-stock! hover:bg-tls-gold!`;
export const DETAIL_ICON = String.raw`before:text-[15px] before:font-[900] before:text-white before:[font-family:'Font_Awesome_6_Free'] before:content-['\f061']`;

// variable product choice table (look of the quick view: smaller, striped rows, scrolls inside)
export const VT_WRAP = "mt-[14px] mb-[10px] max-h-[280px] overflow-auto border-[1px] border-tls-rule bg-white";
export const VT_TABLE = "m-0 w-full table-fixed border-collapse";
const TH = "sticky top-0 z-[1] table-cell border-0 border-b-[1px] border-b-tls-box bg-tls-panel px-[10px] py-[11px] text-center align-middle text-[12px] leading-[1.35] font-[700] tracking-[0.04em] text-tls-dim uppercase";
export const VT_TH_QTY = `${TH} w-[18%] whitespace-nowrap`;
export const VT_TH_NAME = `${TH} w-[52%]`;
export const VT_TH_PRICE = `${TH} w-[30%]`;
export const vtRow = (n: number) => (n % 2 === 0 ? "bg-white" : "bg-tls-light");
const TD = "table-cell border-0 px-[10px] py-[12px] text-center align-middle text-[13px] leading-[1.35] text-tls-dim";
export const vtTd = (kind: "qty" | "name" | "price", n: number, last: boolean) =>
  `${TD} ${kind === "qty" ? "w-[18%] whitespace-nowrap" : kind === "name" ? "w-[52%] font-[400]" : "w-[30%]"}${!last ? " border-b-[1px] border-b-tls-skel" : ""}`;
export const VT_QTY = "mx-auto my-0 inline-block h-[34px] w-[48px] rounded-[2px] border-[1px] border-solid border-tls-edge2 bg-white px-[4px] py-0 text-center text-[14px] text-tls-text [box-shadow:none]";
export const VT_PRICE = "inline-block items-center justify-center min-w-[64px] rounded-[2px] bg-tls-orange px-[12px] py-[6px] text-[13px] leading-[1.2] font-[700] whitespace-nowrap text-white!";
export const VT_AMOUNT = "font-[700] text-white!";
export const VT_CART = "flex shrink grow basis-auto items-stretch gap-0";
