// src/components/home/cardStyles.ts
// Tailwind classes of the product card used by the home sliders (ProductCard) and the "Related Products" tabs (RelatedProducts).
// Shared buttons (wishlist, compare, quick view) are styled from the card wrappers with [&_.class]: variants.

// Orange tooltip bubble above an element with data-tooltip (literal class names: Tailwind cannot see composed ones)
const BUBBLE = [
  "after:pointer-events-none after:invisible after:absolute after:bottom-[calc(100%+8px)] after:z-[40] after:whitespace-nowrap after:rounded-[3px] after:bg-tls-orange after:px-[7.2px] after:py-[2.4px]",
  "after:text-[12px]! after:leading-[1.4286] after:font-[400] after:tracking-[normal] after:text-white after:opacity-0 after:[transition:opacity_0.15s_ease,visibility_0.15s_ease] after:content-[attr(data-tooltip)]",
  "before:pointer-events-none before:invisible before:absolute before:bottom-[calc(100%+3px)] before:z-[40] before:h-0 before:w-0 before:border-t-[5px] before:border-r-[5px] before:border-b-0 before:border-l-[5px]",
  "before:border-solid before:border-t-tls-orange before:border-r-transparent before:border-l-transparent before:opacity-0 before:[transition:opacity_0.15s_ease,visibility_0.15s_ease] before:content-['']",
  "hover:after:visible hover:after:opacity-100 hover:before:visible hover:before:opacity-100 focus-visible:after:visible focus-visible:after:opacity-100 focus-visible:before:visible focus-visible:before:opacity-100",
].join(" ");
// bubble centred over the element / bubble starting at its left edge
const BUBBLE_CENTER = `${BUBBLE} after:left-[50%] before:left-[50%] after:[transform:translateX(-50%)] before:[transform:translateX(-50%)]`;
const BUBBLE_LEFT = `${BUBBLE} after:left-0 before:left-[12px] after:[transform:none] before:[transform:none]`;

// Round blue "quick view" button; it shows on card hover (always on tablets / phones)
export const CARD_QV = [
  "button relative z-[6] m-0 inline-flex h-[35px] min-w-[52px] cursor-pointer items-center justify-center overflow-visible rounded-[50px] border-0 bg-tls-blue px-[16px] py-0 text-[16px] leading-[1] text-white no-underline pointer-events-auto",
  "invisible opacity-0 [box-shadow:none] [transform:scale(0.88)] [transition:opacity_0.2s_ease,visibility_0.2s_ease,transform_0.2s_ease,background_0.2s_ease]",
  "group-hover/card:visible group-hover/card:opacity-100 group-hover/card:[transform:scale(1)] max-760:visible max-760:opacity-100 max-760:[transform:scale(1)] hover:bg-tls-orange focus:bg-tls-orange",
  "[&_.icon]:inline-flex! [&_.icon]:h-[18px] [&_.icon]:w-[18px] [&_.icon]:items-center [&_.icon]:justify-center [&_.icon]:text-[0px] [&_.icon]:leading-[0] [&_.icon_svg]:block [&_.icon_svg]:h-[18px] [&_.icon_svg]:w-[18px] ",
  BUBBLE_CENTER,
].join(" ");

// home card: the magnifier never shrinks; related card: button is 36px wide (min-width 52px wins on screen)
export const HOME_QV = `${CARD_QV} [&_.icon_svg]:shrink-0`;
export const REL_QV = `${CARD_QV} w-[36px]`;

// ---------- home slider card ----------
export const HOME_CARD = "group/card swiper-slide box-border flex h-auto flex-col overflow-visible rounded-[3px] border border-solid border-tls-border bg-white p-[5px]";
export const homeImage = (isNew: boolean) => `relative block aspect-square w-full ${isNew ? "overflow-visible" : "overflow-hidden"}`;
export const QV_WRAP = "pointer-events-none absolute inset-0 z-[5] flex items-center justify-center overflow-visible";
export const IMG_LINK = "block h-full overflow-hidden rounded-[inherit]";
export const HOME_IMG = "block h-full w-full [transition:transform_0.2s_ease-out] group-hover/card:[transform:scale(1.1)]";
export const BADGES = "absolute top-[5px] right-[5px] z-[6] flex flex-col items-end gap-[3px]";
export const BADGE = "block rounded-[3px] bg-tls-orange px-[6px] py-[2px] text-[11px] leading-[1.3] font-[700] whitespace-nowrap text-white uppercase";
export const OOS_RIBBON = "pointer-events-none absolute top-[-3px] left-[9px] z-[7] mx-0 mt-[18px] mb-0 w-[110px] bg-tls-blue px-0 py-[4px] text-center text-[10px] leading-[1.2] font-[700] text-white uppercase [transform:translate3d(-28%,40%,0)_rotate(-45deg)]";
export const HOME_BODY = "flex flex-1 flex-col items-start p-0 text-left";
export const homeName = (isNew: boolean) =>
  `block w-full overflow-hidden p-[8px] text-left text-[14px] leading-[1.35] font-[400] text-ellipsis whitespace-nowrap text-tls-orange no-underline hover:text-tls-blue focus:text-tls-blue${isNew ? " min-h-0" : ""}`;
export const HOME_PRICE = "m-0 w-full border-b-[1px] [border-bottom-style:solid] border-b-tls-border px-[8px] pt-0 pb-[8px] text-left text-[15px] leading-[1.3] text-tls-text";
export const HOME_FOOTER = "flex w-full flex-nowrap items-center justify-between gap-0";
const CART = "inline-flex cursor-pointer items-center justify-center gap-[4px] rounded-[3px] border-0 px-[6px] py-[2px] font-[family-name:inherit] text-[12px] leading-[1.2] text-white [transition:background_0.2s_ease] [&_svg]:hidden";
export const homeCart = (footer: boolean) => `${CART} mt-[8px] mb-[4px] ml-[8px] ${footer ? "mr-0 shrink-0" : "mr-[8px]"} bg-tls-blue hover:bg-tls-orange focus:bg-tls-orange`;
export const HOME_CART_OOS = `${CART} mt-[8px] mr-[8px] mb-[4px] ml-[8px] pointer-events-none cursor-default bg-[#7eb8e0] hover:bg-[#7eb8e0] focus:bg-[#7eb8e0]`;
export const homeActions = (footer: boolean) =>
  footer ? "ml-auto flex w-auto shrink-0 grow-0 basis-auto items-center justify-end gap-0 pt-0 pr-[3px] pb-[4px] pl-[4px]" : "flex w-full items-center justify-start gap-0 pt-0 pr-[3px] pb-[4px] pl-[10px]";

export const HOME_ACTION = [
  "relative mr-[5px] inline-flex h-[35px] w-[35px] cursor-pointer items-center justify-center rounded-[3px] border-0 bg-transparent bg-none p-[3px] text-[#1a1a1a] [transition:color_0.2s_ease] hover:border-transparent hover:text-tls-blue focus:border-transparent focus:text-tls-blue",
  "[&:has(.addonify-cp-button.selected)]:cursor-not-allowed",
  BUBBLE_LEFT,
  "[&_.woosw-btn]:mt-0! [&_.woosw-btn]:inline-flex [&_.woosw-btn]:cursor-pointer [&_.woosw-btn]:items-center [&_.woosw-btn]:justify-center [&_.woosw-btn]:border-0 [&_.woosw-btn]:bg-transparent! [&_.woosw-btn]:bg-none! [&_.woosw-btn]:p-0! [&_.woosw-btn]:text-tls-grey! [&_.woosw-btn]:[box-shadow:none]! [&_.woosw-btn]:[transition:color_0.2s_ease] [&_.woosw-btn]:before:content-[none] [&_.woosw-btn]:h-[38px] [&_.woosw-btn]:w-[40px] [&_.woosw-btn:hover]:text-white!",
  "[&_.addonify-cp-button]:mt-0! [&_.addonify-cp-button]:inline-flex [&_.addonify-cp-button]:cursor-pointer [&_.addonify-cp-button]:items-center [&_.addonify-cp-button]:justify-center [&_.addonify-cp-button]:border-0 [&_.addonify-cp-button]:bg-transparent! [&_.addonify-cp-button]:bg-none! [&_.addonify-cp-button]:p-0! [&_.addonify-cp-button]:text-tls-grey! [&_.addonify-cp-button]:[box-shadow:none]! [&_.addonify-cp-button]:[transition:color_0.2s_ease] [&_.addonify-cp-button]:before:content-[none] [&_.addonify-cp-button]:h-[38px] [&_.addonify-cp-button]:w-[40px]",
  "[&_.woosw-btn-icon::before]:text-[20px] [&_.woosw-btn-icon::before]:text-tls-muted [&_.woosw-btn-icon::before]:[transition:color_0.2s_ease] [&_.woosw-btn:hover_.woosw-btn-icon::before]:text-tls-orange",
  "[&_.addonify-cp-icon]:inline-flex [&_.addonify-cp-icon]:items-center [&_.addonify-cp-icon]:justify-center [&_.addonify-cp-icon]:rounded-[50px] [&_.addonify-cp-icon]:border-[1px] [&_.addonify-cp-icon]:border-solid [&_.addonify-cp-icon]:border-current [&_.addonify-cp-icon]:p-[3px] [&_.addonify-cp-icon]:text-tls-muted [&_.addonify-cp-icon]:[transition:color_0.2s_ease]",
  "[&_.addonify-cp-button:hover_.addonify-cp-icon]:text-tls-orange [&_.addonify-cp-button.selected:hover_.addonify-cp-icon]:text-inherit [&_.addonify-cp-icon_svg]:block [&_.addonify-cp-icon_svg]:h-[12px] [&_.addonify-cp-icon_svg]:w-[12px] [&_.addonify-cp-icon_svg]:fill-current",
].join(" ");

// ---------- Related Products tabs + card ----------
export const REL_SECTION = "kg-sp-related mt-[40px] mb-[20px] [clear:both]";
export const REL_TABS = "mb-[22px] flex flex-wrap items-end gap-[28px] border-b-[1px] [border-bottom-style:solid] border-b-[#e8e8e8] p-0 max-767:gap-[18px]";
const TAB = "mb-[-1px] cursor-pointer border-0 border-b-[1px] [border-bottom-style:solid] bg-transparent bg-none p-0 pb-[8px] font-[family-name:Ubuntu] text-[14px] leading-[1.2] font-[400] tracking-[0.02em] uppercase [appearance:none] hover:text-tls-empty max-767:text-[13px]";
export const relTab = (active: boolean) => (active ? `${TAB} kg-sp-related__tab is-active rounded-none border-b-tls-orange text-tls-text` : `${TAB} kg-sp-related__tab border-b-transparent text-tls-muted`);
export const REL_GRID = "grid grid-cols-[repeat(5,minmax(0px,1fr))] gap-[20px] overflow-hidden max-1199:grid-cols-[repeat(4,minmax(0px,1fr))] max-991:grid-cols-[repeat(3,minmax(0px,1fr))] max-767:grid-cols-[repeat(2,minmax(0px,1fr))] max-767:gap-[12px] max-480:grid-cols-[repeat(1,minmax(0px,1fr))]";

export const REL_CARD = "group/card flex h-full flex-col overflow-visible rounded-none border border-solid border-[#e5e5e5] bg-white p-[5px]";
export const REL_IMAGE = "relative block aspect-square w-full overflow-hidden";
export const REL_QV_WRAP = "pointer-events-none absolute inset-0 z-[5] flex items-center justify-center overflow-visible bg-[rgba(255,255,255,0.35)] opacity-0 [transition:opacity_0.2s_ease] group-hover/card:pointer-events-auto group-hover/card:opacity-100 max-991:pointer-events-auto max-991:opacity-100";
export const REL_IMG = "block h-full w-full [transition:transform_0.2s_ease-out] group-hover/card:[transform:scale(1.08)]";
export const REL_BODY = "flex min-w-0 flex-auto flex-col";
export const REL_NAME = "m-0 block w-full overflow-hidden pt-[10px] pr-[8px] pb-[6px] pl-[8px] text-left text-[14px] leading-[1.35] font-[400] text-ellipsis whitespace-nowrap text-tls-orange no-underline hover:text-[#1f73b7] focus:text-[#1f73b7]";
export const REL_PRICE = "m-0 w-full border-b-[1px] [border-bottom-style:solid] border-b-tls-skel px-[8px] pt-0 pb-[10px] text-left text-[15px] leading-[1.3] text-tls-text [&_.amount]:mr-[6px] [&_.amount]:font-[400] [&_.amount]:text-tls-text";
export const REL_PRICE_TEXT = "mr-[6px] font-[400] text-tls-text";
export const REL_FOOTER = "relative mt-auto flex w-full flex-nowrap items-center justify-between gap-[8px] pt-[8px] pr-[4px] pb-[4px] pl-[4px]";
export const REL_CART = "m-0 inline-flex min-h-0 cursor-pointer items-center justify-center gap-[4px] rounded-[2px] border-0 bg-[#1f73b7] px-[10px] py-[6px] font-[family-name:inherit] text-[12px] leading-[1.2] font-[500] text-white! normal-case no-underline! [transition:background_0.2s_ease] hover:bg-tls-orange focus:bg-tls-orange";
export const REL_CART_OOS = `${REL_CART} pointer-events-none cursor-default bg-[#7eb8e0] hover:bg-[#7eb8e0] focus:bg-[#7eb8e0]`;
export const REL_ACTIONS = "ml-auto inline-flex w-auto shrink-0 grow-0 basis-auto items-center justify-end gap-[2px] pt-0 pr-[3px] pb-[4px] pl-[4px]";
export const REL_ACTION = [
  "kg-action-tooltip inline-flex min-h-[28px] min-w-[28px] items-center justify-center text-tls-muted",
  "[&_.woosw-btn]:m-0! [&_.woosw-btn]:inline-flex! [&_.woosw-btn]:h-[28px]! [&_.woosw-btn]:w-[28px]! [&_.woosw-btn]:cursor-pointer [&_.woosw-btn]:items-center [&_.woosw-btn]:justify-center [&_.woosw-btn]:rounded-none! [&_.woosw-btn]:border-0! [&_.woosw-btn]:bg-transparent! [&_.woosw-btn]:bg-none! [&_.woosw-btn]:p-0! [&_.woosw-btn]:leading-[1]! [&_.woosw-btn]:text-tls-muted! [&_.woosw-btn]:no-underline! [&_.woosw-btn]:[box-shadow:none]! [&_.woosw-btn]:[transition:color_0.2s_ease] [&_.woosw-btn]:before:content-[none]! [&_.woosw-btn:hover]:text-tls-orange!",
  "[&_.addonify-cp-button]:m-0! [&_.addonify-cp-button]:inline-flex! [&_.addonify-cp-button]:h-[28px]! [&_.addonify-cp-button]:w-[28px]! [&_.addonify-cp-button]:cursor-pointer [&_.addonify-cp-button]:items-center [&_.addonify-cp-button]:justify-center [&_.addonify-cp-button]:rounded-none! [&_.addonify-cp-button]:border-0! [&_.addonify-cp-button]:bg-transparent! [&_.addonify-cp-button]:bg-none! [&_.addonify-cp-button]:p-0! [&_.addonify-cp-button]:leading-[1]! [&_.addonify-cp-button]:text-tls-muted! [&_.addonify-cp-button]:no-underline! [&_.addonify-cp-button]:[box-shadow:none]! [&_.addonify-cp-button]:[transition:color_0.2s_ease] [&_.addonify-cp-button]:before:content-[none]! [&_.addonify-cp-button:hover]:text-tls-orange!",
  "[&_.woosw-btn-icon]:text-tls-muted [&_.woosw-btn-icon::before]:text-[18px] [&_.woosw-btn-icon::before]:text-tls-muted [&_.woosw-btn-icon::before]:[transition:color_0.2s_ease]",
  "[&_.addonify-cp-icon]:inline-flex! [&_.addonify-cp-icon]:items-center [&_.addonify-cp-icon]:justify-center [&_.addonify-cp-icon]:rounded-[50px] [&_.addonify-cp-icon]:border-[1px] [&_.addonify-cp-icon]:border-solid [&_.addonify-cp-icon]:border-current [&_.addonify-cp-icon]:p-[3px] [&_.addonify-cp-icon]:text-tls-muted [&_.addonify-cp-icon]:[transition:color_0.2s_ease] [&_.addonify-cp-icon:hover]:text-tls-orange [&_.addonify-cp-button:hover_.addonify-cp-icon]:text-tls-orange",
  "[&_.addonify-cp-icon_svg]:h-[12px] [&_.addonify-cp-icon_svg]:w-[12px] [&_.addonify-cp-icon_svg]:fill-current",
].join(" ");
