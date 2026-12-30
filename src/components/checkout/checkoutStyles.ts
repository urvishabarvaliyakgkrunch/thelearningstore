// src/components/checkout/checkoutStyles.ts
// Tailwind class strings of the checkout page: coupon bar, billing / shipping / notes boxes, form rows, "Your order" table, payment, Place order.
// Old rules: styles/cart-checkout.css `.woocommerce-checkout ...`. (Gift certificate box = components/cart/cartStyles.ts `GVC_*`.)

// ---------- coupon bar ----------
export const TOGGLE = "mx-0! mt-0! mb-[10px]!";
export const INFO = "m-0 flex items-center border-[1px] border-l-[3px] border-tls-rule border-l-tls-blue bg-white py-[12px] pr-[16px] pl-[45px] text-[14px] text-tls-dim [&::before]:text-tls-blue";
export const SHOWCOUPON = "hidden";
export const COUPON_BAR = "mx-0! mt-0! mb-[6px]! flex! flex-nowrap items-stretch gap-[10px] border-0! bg-transparent! p-0! [box-shadow:none]! max-767:flex-wrap!";
export const COUPON_FIRST = "m-0! w-auto! min-w-[unset] shrink grow basis-auto p-0!";
export const COUPON_LAST = "m-0! w-auto! min-w-[unset] shrink-0 grow-0 basis-auto p-0!";
export const COUPON_LABEL = "mt-0 mr-0 mb-[4px] ml-0 block text-[14px] leading-[1.3] font-[500] text-tls-blue";
export const COUPON_INPUT =
  "m-0! box-border h-auto! w-full! rounded-[5px]! border-[1px]! border-solid! border-tls-hr! bg-white! px-[16px]! py-[12px]! text-[14px] text-tls-dim [box-shadow:none]! [transition:border-color_0.2s_ease] focus:border-tls-blue! focus:outline-none max-767:mb-[8px]! max-767:rounded-[3px]!";
export const COUPON_BTN =
  "m-0! h-auto! cursor-pointer rounded-[5px]! border-0! bg-tls-deep! px-[22px]! py-[14px]! text-[14px]! font-[400]! whitespace-nowrap text-white! uppercase! [box-shadow:none]! hover:bg-tls-orange! max-767:w-full! max-767:rounded-[3px]!";

// ---------- page grid ----------
export const FORM = "mb-[20px] box-border grid! w-full! grid-cols-[1fr_380px] grid-rows-[auto_1fr] gap-x-[24px] gap-y-0 max-991:block!";
export const COL2 = "float-none! w-auto! min-w-0! [grid-column:1]! [grid-row:2]! max-991:w-full! max-991:max-w-full";
export const COL = "float-none m-0 w-full max-w-full p-0";
const H3 = "m-0! box-border flex items-center gap-[8px] rounded-none border-0 bg-tls-blue px-[16px] py-[12px] text-[14px] leading-[1.3] font-[500] tracking-[0.03em] text-white! uppercase";
export const HEAD = `${H3} w-full`;
export const HEAD_SHIP = `${H3} float-none! w-full [clear:both]`;
export const HEAD_ORDER = `${H3} float-none! w-auto! min-w-0! [align-self:start] [grid-column:2]! [grid-row:2]! max-991:mt-[20px]! max-991:w-full! max-991:max-w-full`;
export const BILLING = "m-0 p-0";
export const FIELD_WRAP = "flex flex-wrap gap-x-[16px] gap-y-0 border-[1px] border-t-0 border-tls-rule bg-white pt-[18px] pr-[16px] pb-[4px] pl-[16px]";
export const SHIP_FIELDS = "mx-0 mt-[20px]! mb-0 flow-root p-0";
export const SHIP_LABEL = "cursor-pointer text-[14px] font-[500] text-white!";
export const SHIP_CHECK = "accent-white";
export const ADD_FIELDS = "mx-0 mt-[18px]! mb-0 p-0";
export const ADD_WRAP = "border-[1px] border-t-0 border-tls-rule bg-white px-[16px] py-[18px]";
export const REVIEW = "mt-[42px] float-none! w-auto! min-w-0! [align-self:start] [grid-column:2]! [grid-row:2]! max-992:mt-0! max-991:w-full! max-991:max-w-full";

// ---------- form rows ----------
const HALF = "min-w-[unset] shrink grow basis-[calc(50%_-_8px)] max-767:shrink-0 max-767:grow-0 max-767:basis-full";
export const rowClass = (half?: "first" | "last", invalid?: boolean) =>
  `${half ? HALF : "shrink-0 grow-0 basis-full"}${invalid ? " [&_input.input-text]:border-tls-error" : ""}`;
export const NOTES_ROW = "[clear:left]";
export const LABEL = "mt-0 mr-0 mb-[4px] ml-0 block text-[14px] font-[500] text-tls-blue";
export const REQUIRED = "visible font-[700] text-tls-blue no-underline";
export const OPTIONAL = "font-[500] text-tls-blue";
export const WRAP = "w-full";
export const INPUT =
  "m-0 box-border rounded-[5px] border-[1px] border-solid border-tls-hr bg-white px-[14px] py-[12px] text-[14px] text-tls-dim [box-shadow:none] [transition:border-color_0.2s_ease] focus:border-tls-blue! focus:outline-none";
export const TEXTAREA = `${INPUT} min-h-[80px] [resize:vertical]`;
export const FIELD_ERROR = "mt-[4px] block text-[13px] text-tls-error";

// ---------- "Your order" table ----------
export const RV_TABLE = "m-0 w-full table-fixed border-collapse border-[1px] border-tls-rule bg-white";
const RV_TH = "border-x-0 border-b-[1px] border-b-tls-hr bg-tls-panel px-[12px] py-[14px] align-middle text-[12px] font-[700] tracking-[0.04em] text-tls-grey uppercase";
export const RV_TH_NAME = `${RV_TH} text-left`;
export const RV_TH_TOTAL = `${RV_TH} text-right whitespace-nowrap`;
const RV_TD = "border-0 bg-white px-[10px] py-[12px] align-middle text-[13px] text-tls-dim [overflow-wrap:break-word]";
export const RV_TD_NAME = RV_TD;
export const RV_TD_TOTAL = `${RV_TD} text-right whitespace-nowrap`;
const FOOT = "border-0 border-t-[1px] border-t-tls-skel bg-white px-[10px] py-[12px] align-middle whitespace-nowrap text-tls-dim [overflow-wrap:break-word]";
export const FOOT_TH = `${FOOT} text-left text-[13px] font-[700]`;
export const FOOT_TD = `${FOOT} text-right text-[13px]`;
export const FOOT_TD_LEFT = `${FOOT} text-left text-[13px]`;
export const TOTAL_TH = `${FOOT} text-left text-[13px] font-[700]!`;
export const TOTAL_TD = `${FOOT} flex flex-wrap text-right text-[13px] font-[700]! [justify-content:end]`;
export const TAX_NOTE = "text-[10px] font-[400] text-tls-grey";
export const TAX_NOTE_TOTAL = `${TAX_NOTE} ml-[2px]`;
export const TAX_NOTE_SHIP = `${TAX_NOTE} ml-0 block`;
export const REMOVE_COUPON = "font-[700] text-tls-danger underline";
export const SHIP_ITEM = "flex items-center gap-[6px] p-0 text-[13px] text-tls-dim";
export const SHIP_RADIO = "accent-tls-blue";
export const SHIP_RATE_LABEL = "flex! flex-wrap text-[11px]";

// ---------- payment ----------
export const PAY = "mt-[16px] mb-0 rounded-none border-0 bg-transparent p-0";
export const PAY_LIST = "m-0 list-none rounded-none border-[1px] border-tls-rule bg-white px-[16px] py-[14px] text-left";
export const PAY_ITEM = "m-0 p-0 text-left leading-[2] font-[400] mb-[10px] last:mb-0";
export const PAY_RADIO = "mt-0 mr-[1em] mb-0 ml-0 accent-tls-blue";
export const PAY_LABEL = "inline-flex cursor-pointer items-center gap-[8px] text-[14px] font-[400] text-tls-dim";
export const PAY_LOGO = "relative mt-[-2px] ml-[0.5em] max-h-[24px] w-auto p-0 align-middle [box-shadow:none]";
export const PAY_BOX = "relative mt-[8px] mb-0 [&::before]:hidden box-border w-full rounded-none border-[1px] border-tls-rule bg-tls-zebra px-[16px] py-[12px] text-[13px] leading-[1.5] text-tls-dim";
export const PAY_TEXT = "mb-0";
export const PLACE = "mt-[16px] mb-0 border-none bg-transparent p-[1em]";
export const PRIVACY = "m-0 pt-[10px] text-[13px] leading-[1.5] text-tls-empty";
export const PRIVACY_LINK = "underline";
export const PLACE_BTN =
  "mx-0! mt-0! mb-[16px]! block! min-h-[42px] w-full! cursor-pointer rounded-[5px]! border-0! bg-tls-blue! px-[24px]! py-[14px]! text-center text-[14px]! font-[400]! text-white! uppercase! [box-shadow:none]! [transition:background_0.2s_ease] hover:bg-tls-orange! disabled:cursor-progress disabled:opacity-60";
