// src/components/cart/cartStyles.ts
// Tailwind class strings of the cart page (frame, items table, coupon, gift certificate, totals box, buttons).
// Old rules: styles/cart-checkout.css `.woocommerce-cart ...`. Checkout = components/checkout (still CSS for now).

// ---------- page frame (CartShell) ----------
export const SHELL_MAIN = "max-w-full!";
export const SHELL_CRUMB = "border-b-[1px]! border-b-tls-border!";
export const SHELL_HEAD = "border-b-0!";
export const SHELL_TITLE = "relative mx-auto px-0! border-b-0! max-767:text-[32px] [&::after]:left-0 [&::after]:bg-none";
export const SHELL_BOX = "mx-auto my-0 w-full max-w-[1320px]! px-[20px] pt-[20px]";

// ---------- items table ----------
export const CART_FORM = "w-full";
export const CART_TABLE = "mt-0 mr-0 mb-[28px] ml-0 w-full border-collapse border-[1px] border-tls-rule bg-white";
const TH = "border-0 bg-tls-panel p-[12px] align-middle text-[12px] leading-[1.42857] font-[700] tracking-[0.04em] text-tls-grey uppercase";
export const TH_LEFT = `${TH} text-left`;
export const TH_LEFT_NOWRAP = `${TH} text-left whitespace-nowrap`;
export const TH_RIGHT = `${TH} text-right whitespace-nowrap`;
export const TH_THUMB = `${TH} min-w-[32px] text-left`;
const TD = "border-0 bg-white p-[12px] align-middle text-[16px] text-tls-grey max-767:mr-[5px] max-767:w-full! max-767:[&::before]:mr-[5px]";
export const TD_THUMB = `${TD} min-w-[32px]`;
export const TD_TEXT = TD;
export const TD_LEFT_NOWRAP = `${TD} text-left whitespace-nowrap`;
export const TD_RIGHT = `${TD} text-right whitespace-nowrap`;
export const TD_QTY = `${TD} flex-row flex-nowrap items-center gap-[8px] whitespace-nowrap max-767:flex-wrap`;
export const THUMB_IMG = "block h-auto w-[32px] max-w-[50px] [box-shadow:none]";
export const NAME_LINK = "text-[16px] leading-[1.35] font-[400] text-tls-orange! underline hover:text-tls-amber-dark!";
export const QTY_WRAP = "float-none m-0 inline-flex";
export const QTY_INPUT =
  "m-0 h-[40px]! w-full! max-w-[60px] min-w-[36px] [appearance:textfield] rounded-[3px] border-[1px]! border-solid! border-tls-hr! bg-white px-[6px] py-[4px] text-center align-middle text-[16px] text-tls-text [box-shadow:none] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:[-webkit-appearance:none]";
export const REMOVE =
  "mt-0 mr-0 mb-0 ml-[4px] inline-flex h-[40px] w-[40px] min-w-[40px] items-center justify-center rounded-[3px] border-0 bg-tls-gold p-0 text-[22px] leading-[1] font-[300] text-white! no-underline [text-indent:0] hover:bg-tls-gold-dark";
export const UPDATE = String.raw`m-0! inline-flex! h-[40px]! w-[40px]! min-w-[40px] cursor-pointer items-center justify-center rounded-[3px]! border-0! bg-tls-deep! p-0! align-middle text-[0px]! leading-[0]! text-white! [box-shadow:none]! hover:bg-tls-deep-dark! disabled:cursor-not-allowed disabled:bg-tls-deep! disabled:opacity-50 disabled:hover:bg-tls-deep! before:block before:h-[18px] before:w-[18px] before:bg-transparent before:bg-center before:bg-no-repeat before:[background-image:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2024%2024'%20fill='none'%20stroke='%23ffffff'%20stroke-width='2.2'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Cpolyline%20points='23%204%2023%2010%2017%2010'/%3E%3Cpolyline%20points='1%2020%201%2014%207%2014'/%3E%3Cpath%20d='M3.51%209a9%209%200%200%201%2014.85-3.36L23%2010M1%2014l4.64%204.36A9%209%200%200%200%2020.49%2015'/%3E/%3E%3C/svg%3E")] before:[background-size:18px_18px] before:content-['']`;

// ---------- "Would You Like Next": coupon + gift certificate ----------
export const NEXT_TITLE = "mt-[24px] mr-0 mb-[15px] ml-0 text-[30px] leading-[1.2] font-[400] text-tls-text";
export const NEXT_TEXT = "mt-0 mr-0 mb-[15px] ml-0 text-[16px] leading-[1.45] text-tls-text";
export const COUPON = "mx-0! mt-0! mb-[16px]! box-border flex! w-full! max-w-full! flex-row! flex-nowrap! items-stretch! gap-[5px]! p-0! max-767:flex-col!";
const FIELD_INPUT =
  "m-0! box-border h-[42px] min-h-[38px] w-full! rounded-l-[3px]! rounded-r-[0px]! border-[1px]! border-solid! border-tls-hr! bg-white! px-[8px]! py-[5px] text-[14px] text-tls-dim [box-shadow:none]!";
export const COUPON_INPUT = `${FIELD_INPUT} shrink grow basis-[0%]`;
const FIELD_BTN =
  "m-0! box-border cursor-pointer rounded-[3px]! border-0! bg-tls-blue! p-[12px]! text-[14px]! font-[400]! whitespace-nowrap text-white! uppercase! [box-shadow:none]! hover:bg-tls-orange!";
export const COUPON_BTN = `${FIELD_BTN} w-auto! max-767:min-w-0`;
export const GV_BOX =
  "mx-0! mt-0! mb-[36px]! flex! w-full! max-w-full [clear:both] items-stretch! flex-nowrap! gap-[10px]! rounded-none! border-0! bg-transparent! p-0! [box-shadow:none]! max-767:flex-col! max-767:flex-wrap!";
export const GV_TITLE = "mt-0 mr-0 mb-[0.75em] ml-0 hidden! text-[1.05em] max-767:w-full max-767:rounded-t-[3px] max-767:rounded-b-[0px]";
export const GV_FIELD =
  "mx-0! mt-0! mb-[16px]! box-border flex! w-full! max-w-full! min-w-0 shrink! grow! basis-auto! flex-row! flex-nowrap! items-stretch! gap-0! p-0! max-767:flex-col!";
export const GV_INPUT = `${FIELD_INPUT} min-w-0 shrink grow basis-auto focus:border-[1px]! focus:border-tls-blue! focus:outline-none max-767:mb-[8px]! max-767:rounded-r-[3px]!`;
export const GV_BTN = `${FIELD_BTN} h-auto! w-auto shrink-0 grow-0 basis-auto max-767:w-full! max-767:min-w-0`;

// ---------- totals box ----------
export const COLLATERALS = "mx-0 mt-0 mb-[10px] flex w-full flex-col items-stretch justify-end";
export const TOTALS = "float-none! contents w-auto max-w-none border-0! bg-transparent! p-0!";
export const TOTALS_TABLE =
  "mt-0! mr-0! mb-0! ml-auto! w-full max-w-[360px] self-end border-collapse border-[1px]! border-solid! border-tls-hr! bg-white p-0 max-991:ml-0! max-991:max-w-full";
export const TOT_ROW = "group/row";
export const TOT_ROW_TAX = "group/row bg-tls-wash";
const TOT_CELL = "border-0! border-b-[1px]! border-b-tls-hr! p-[12px]! align-middle! leading-[1.4]! text-[16px]! text-tls-grey! text-right! whitespace-nowrap bg-white! group-even/row:bg-tls-zebra!";
export const TOT_TH = `${TOT_CELL} w-[35%] font-[700] max-767:text-left!`;
export const TOT_TD = `${TOT_CELL} min-w-[110px] font-[400]! max-575:[&::before]:text-[13px]`;
const TOT_LAST = "border-0! p-[12px]! align-middle! leading-[1.4]! text-[14px]! text-tls-grey! text-right! whitespace-nowrap bg-tls-zebra!";
export const TOT_TH_LAST = `${TOT_LAST} w-[35%] font-[700] max-767:text-left!`;
export const TOT_TD_LAST = `${TOT_LAST} min-w-[110px] font-[700]! max-575:[&::before]:text-[13px]`;
export const SHIP_LIST = "max-575:pt-[10px]!";
export const SHIP_ITEM = "flex items-center [justify-content:end] max-575:text-[12px]!";
export const SHIP_DEST = "mb-0 whitespace-normal max-575:text-[12px]!";
export const SHIP_CHANGE = "float-none mt-[0.5em] inline-block text-tls-gold! max-575:text-[12px]!";

// ---------- buttons under the totals ----------
export const PROCEED =
  "m-0! box-border flex! w-full! max-w-full [clear:both] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] justify-between gap-[10px]! self-stretch! border-0! pt-[10px] pr-0 pb-[1em] pl-0 max-767:flex-col";
export const PROCEED_SIDE = "box-border grid-cols-[minmax(0,1fr)_minmax(0,1fr)] w-full! max-w-full! gap-[10px]! max-767:grid-cols-[1fr]";
const BTN =
  "m-0! flex! w-full! max-w-full min-w-0! items-center! justify-center! px-[18px]! py-[13px]! text-center! text-[13px]! leading-[1]! font-[400]! uppercase no-underline! [font-family:inherit] [transition:all_0.3s_ease]! max-767:whitespace-normal";
export const SHOP_BTN = `${BTN} rounded-[3px] bg-tls-panel! text-tls-text! hover:bg-tls-border! hover:text-white! hover:[box-shadow:0_10px_30px_rgba(0,0,0,0.1)]`;
export const CHECKOUT_BTN = `${BTN} bg-tls-deep! text-white! hover:bg-tls-orange! hover:text-white!`;

// Gift certificate box on the CHECKOUT page (a little different from the cart one: title shown, 5px corners, dark blue button)
export const GVC_BOX =
  "mx-0! mt-[16px]! mb-[16px]! flex! w-full! [clear:both] items-stretch! flex-nowrap! gap-[10px]! rounded-none! border-0! bg-transparent! p-0! [box-shadow:none]! max-767:flex-wrap!";
export const GVC_TITLE = "hidden! mt-0 mr-0 mb-[0.75em] ml-0 text-[1.05em] max-767:w-full max-767:rounded-t-[3px] max-767:rounded-b-[0px]";
export const GVC_FIELD = "m-0! flex! min-w-0 flex-[1_1_auto]! flex-nowrap! items-stretch! gap-[10px]! p-0! max-767:w-full max-767:flex-wrap!";
export const GVC_INPUT =
  "m-0! box-border min-w-0 w-0! grow rounded-[5px]! border-[1px]! border-solid! border-tls-hr! bg-white! px-[14px]! py-0! text-[14px] text-tls-dim [box-shadow:none]! focus:border-tls-blue! focus:outline-none max-767:h-[42px] max-767:w-full! max-767:rounded-none!";
export const GVC_BTN =
  "m-0! h-auto! shrink-0 rounded-[5px]! border-0! bg-tls-deep! px-[18px]! py-[14px]! text-[14px]! font-[400]! text-white! uppercase! hover:bg-tls-orange! max-767:w-full! max-767:rounded-t-none! max-767:rounded-b-[3px]!";
