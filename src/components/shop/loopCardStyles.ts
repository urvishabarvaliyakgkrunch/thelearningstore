// src/components/shop/loopCardStyles.ts
// Tailwind classes of the shop grid card (LoopCard), grid AND list view (same look as the WP theme kg-custom CSS).
// List view = the products column has .kg-shop-view--list: those classes use the [.kg-shop-view--list_&]: variant.
// The wishlist / compare / quick view buttons and LoopAddToCart are shared components (also on the compare page), so the
// card styles them from its own wrappers with [&_.class]: variants. NOTE: "__" in such a selector would become a space in
// Tailwind, so BEM names with __ are reached another way (.quantity input, .kg-atc .button). [&::before] (not before:) keeps the
// icon font's content.

export const CARD_LIST = [
  "mx-0 mt-[10px] mb-[20px] grid w-full list-none grid-cols-[repeat(3,minmax(0px,1fr))] gap-[15px] overflow-hidden p-0 [&::before]:hidden [&::after]:hidden",
  "max-1100:grid-cols-[repeat(2,minmax(0px,1fr))] max-600:grid-cols-[1fr]",
  "[.kg-shop-view--list_&]:gap-0 [.kg-shop-view--list_&]:grid-cols-[1fr] max-1100:[.kg-shop-view--list_&]:grid-cols-[1fr]",
].join(" ");

export const CARD = [
  "group/card m-0! grid h-full w-full! float-none! list-none grid-cols-[1fr] [grid-template-areas:'media'_'body'] overflow-visible rounded-[7px] [border:1px_solid_var(--tls-border)] bg-white bg-none p-0! text-left",
  "[transition:box-shadow_0.2s_ease] [.kg-shop-view--grid_&]:hover:[box-shadow:rgba(0,0,0,0.1)_0px_10px_30px]",
  "[.kg-shop-view--list_&]:[border-bottom:1px_solid_var(--tls-border)] [.kg-shop-view--list_&]:border-t-0 [.kg-shop-view--list_&]:border-r-0 [.kg-shop-view--list_&]:border-l-0 [.kg-shop-view--list_&]:[border-top-style:none] [.kg-shop-view--list_&]:[border-right-style:none] [.kg-shop-view--list_&]:[border-left-style:none]",
  "[.kg-shop-view--list_&]:rounded-none [.kg-shop-view--list_&]:bg-transparent [.kg-shop-view--list_&]:pt-[25px]! [.kg-shop-view--list_&]:pb-[25px]! [.kg-shop-view--list_&]:[box-shadow:none] [.kg-shop-view--list_&]:[align-items:start]",
  "[.kg-shop-view--list_&]:grid-cols-[295px_minmax(0px,1fr)] [.kg-shop-view--list_&]:[grid-template-areas:'media_body'] max-640:[.kg-shop-view--list_&]:grid-cols-[100%] max-640:[.kg-shop-view--list_&]:[grid-template-areas:'media'_'body']",
].join(" ");

export const CARD_LINK = "relative block overflow-hidden rounded-[5px] bg-tls-panel bg-none [grid-area:media] [.kg-shop-view--list_&]:[align-self:start]";
export const CARD_IMG = "mb-0! block aspect-square h-full w-full [transition:transform_0.25s_ease] group-hover/card:[transform:scale(1.1)]";
export const SALE_BADGE = "absolute top-[5px] right-[5px] z-[4] m-0 min-h-0 min-w-0 rounded-[3px] bg-tls-orange bg-none px-[6px] py-[2px] text-[11px] leading-[1.3] font-[700] text-white uppercase";
export const OOS_BADGE = "pointer-events-none absolute top-0 left-[4px] z-[5] mx-0 mt-[11px] mb-0 w-[110px] [background:var(--tls-blue)] px-0 py-[4px] text-center text-[10px] leading-[1.2] font-[700] text-white uppercase [transform:translate3d(-28%,40%,0px)_rotate(-45deg)]";

// Round "quick view" button in the middle of the image: shows on card hover (always on tablets / phones)
export const CARD_QV = [
  "button addonify-qvm-button relative z-[6] inline-flex! h-[40px] min-w-[40px] cursor-pointer items-center justify-center self-center [justify-self:center] [grid-area:media] overflow-visible! rounded-[50px]! border-0! border-none! border-current!",
  "[background:var(--tls-blue)]! px-[16px]! py-0! text-[0px]! leading-[0] text-white! opacity-[0] invisible [transform:scale(0.88)] [transition:opacity_0.2s_ease,visibility_0.2s_ease,transform_0.2s_ease,background_0.2s_ease]",
  "max-991:visible max-991:opacity-[1] max-991:[transform:scale(1)] group-hover/card:visible group-hover/card:opacity-[1] group-hover/card:[transform:scale(1)] hover:bg-tls-orange! hover:bg-none! focus:bg-tls-orange! focus:bg-none!",
  "[&_.icon]:relative [&_.icon]:inline-flex! [&_.icon]:h-[16px] [&_.icon]:w-[16px] [&_.icon]:items-center [&_.icon]:justify-center [&_.icon]:text-[0px]! [&_.icon]:leading-[0]! [&_.icon_svg]:hidden!",
  "[&_.icon]:before:block [&_.icon]:before:h-[16px] [&_.icon]:before:w-[16px] [&_.icon]:before:bg-current [&_.icon]:before:content-[''] [&_.icon]:before:mask-qv",
].join(" ");

export const CARD_WRAP = "grid min-w-0 shrink grow basis-[0%] grid-cols-[minmax(0px,1fr)_auto] [grid-area:body] [.kg-shop-view--list_&]:pt-0 [.kg-shop-view--list_&]:pl-[20px] max-640:[.kg-shop-view--list_&]:pt-[10px] max-640:[.kg-shop-view--list_&]:pl-0";
export const CARD_META = [
  "col-[1/-1] flex flex-wrap items-center justify-between gap-x-[10px] gap-y-[4px] bg-tls-head bg-none p-[9px] text-[14px] leading-[1.3] text-tls-muted",
  "[.kg-shop-view--list_&]:mb-[10px] [.kg-shop-view--list_&]:bg-transparent [.kg-shop-view--list_&]:bg-none [.kg-shop-view--list_&]:p-0 [.kg-shop-view--list_&]:text-[16px] max-640:[.kg-shop-view--list_&]:text-[14px]",
].join(" ");
export const META_ITEM = "m-0 min-w-0";
export const META_LABEL = "hidden [.kg-shop-view--list_&]:inline";
export const BRAND_LINK = "text-tls-muted underline hover:text-tls-orange hover:no-underline [.kg-shop-view--list_&]:text-tls-orange";
export const CARD_TITLE = "col-[1/-1] pt-[15px] pr-[10px] pb-[7px] pl-[10px] [.kg-shop-view--list_&]:p-0";
export const CARD_TITLE_LINK = [
  "block min-h-[43px] overflow-hidden text-[16px] leading-[1.35] font-[400] text-tls-text no-underline",
  "[.kg-shop-view--list_&]:min-h-[unset] [.kg-shop-view--list_&]:text-ellipsis [.kg-shop-view--list_&]:whitespace-nowrap [.kg-shop-view--list_&]:text-[22px] max-640:[.kg-shop-view--list_&]:text-[20px]",
].join(" ");
// Short description: list view only, two lines
export const CARD_DESC = [
  "col-[1/-1] mx-0 my-[10px] hidden text-[13px] leading-[1.5] text-tls-grey",
  "[.kg-shop-view--list_&]:mt-[5px] [.kg-shop-view--list_&]:mb-0 [.kg-shop-view--list_&]:overflow-hidden [.kg-shop-view--list_&]:text-[14px] [.kg-shop-view--list_&]:[display:-webkit-box] [.kg-shop-view--list_&]:[-webkit-line-clamp:2] [.kg-shop-view--list_&]:[-webkit-box-orient:vertical]",
].join(" ");
export const CARD_PRICE = "col-[1/-1] pt-0 pr-[10px] pb-[5px] pl-[10px] text-[16px] leading-[1.3] text-tls-grey [.kg-shop-view--list_&]:pr-0 [.kg-shop-view--list_&]:pb-[10px] [.kg-shop-view--list_&]:pl-0";
export const PRICE_AMOUNT = "price m-0 flex flex-wrap items-center gap-[5px] text-[16px] text-tls-grey [.kg-shop-view--list_&]:text-[22px] [.kg-shop-view--list_&]:font-[600] [.kg-shop-view--list_&]:text-tls-orange";
export const PRICE_OLD = "order-[2] text-[14px] font-[400] text-tls-muted line-through opacity-[1]";
export const PRICE_NEW = "order-[1] font-[400] text-tls-grey no-underline [.kg-shop-view--list_&]:text-tls-orange";
export const PRICE_EX = "hidden text-[12px] text-tls-grey [.kg-shop-view--list_&]:mt-[2px] [.kg-shop-view--list_&]:block";
export const CART_ROW = "flex items-center justify-between [.kg-shop-view--list_&]:flex-wrap [.kg-shop-view--list_&]:[justify-content:start] [.kg-shop-view--list_&]:gap-[10px]";

// Quantity box + Add to cart / Select Option / Out of Stock (LoopAddToCart inside)
export const CART_BOX = [
  "col-start-1 col-end-auto self-center pt-0 pr-0 pb-[15px] pl-[10px] [.kg-shop-view--list_&]:pb-0 [.kg-shop-view--list_&]:pl-0",
  "[&_.kg-atc]:inline-flex [&_.kg-atc]:flex-nowrap [&_.kg-atc]:items-center [&_.kg-atc]:gap-[5px] [&_.quantity]:m-0",
  "[&_.quantity_input]:h-[33px] [&_.quantity_input]:w-[42px] [&_.quantity_input]:max-w-[60px] [&_.quantity_input]:rounded-[3px] [&_.quantity_input]:[border:1px_solid_var(--tls-border)] [&_.quantity_input]:bg-white [&_.quantity_input]:bg-none [&_.quantity_input]:px-[6px] [&_.quantity_input]:py-[4px] [&_.quantity_input]:text-center [&_.quantity_input]:text-[13px] [&_.quantity_input]:text-tls-text",
  "[.kg-shop-view--list_&_.quantity_input]:h-[38px] [.kg-shop-view--list_&_.quantity_input]:w-[50px]",
  "[&_.kg-atc_.button]:mt-0! [&_.kg-atc_.button]:min-h-[33px] [&_.kg-atc_.button]:rounded-[3px] [&_.kg-atc_.button]:border-0 [&_.kg-atc_.button]:border-none [&_.kg-atc_.button]:border-current [&_.kg-atc_.button]:[background:var(--tls-blue)] [&_.kg-atc_.button]:px-[18px] [&_.kg-atc_.button]:py-[10px]",
  "[&_.kg-atc_.button]:text-[12px] [&_.kg-atc_.button]:leading-[1] [&_.kg-atc_.button]:font-[400] [&_.kg-atc_.button]:text-white! [&_.kg-atc_.button]:uppercase [&_.kg-atc_.button:hover]:bg-tls-orange [&_.kg-atc_.button:hover]:bg-none",
  "[.kg-shop-view--list_&_.kg-atc_.button]:min-h-[38px] [.kg-shop-view--list_&_.kg-atc_.button]:text-[13px]",
  "[&_.kg-atc_.button[aria-disabled=true]]:cursor-not-allowed [&_.kg-atc_.button[aria-disabled=true]]:bg-[#9ec8e6]! [&_.kg-atc_.button[aria-disabled=true]]:bg-none!",
].join(" ");

// Wishlist + compare icons (bordered squares in list view)
export const CARD_EXTRAS = [
  "col-start-2 col-end-auto inline-flex items-center justify-end gap-0 pt-0 pr-[10px] pb-[15px] pl-0 [.kg-shop-view--list_&]:gap-[5px] [.kg-shop-view--list_&]:pr-0 [.kg-shop-view--list_&]:pb-0",
  "[&_.woosw-btn]:mt-0! [&_.woosw-btn]:inline-flex [&_.woosw-btn]:h-[38px] [&_.woosw-btn]:w-[40px] [&_.woosw-btn]:cursor-pointer [&_.woosw-btn]:items-center [&_.woosw-btn]:justify-center [&_.woosw-btn]:border-0 [&_.woosw-btn]:border-none [&_.woosw-btn]:border-current [&_.woosw-btn]:bg-transparent! [&_.woosw-btn]:bg-none! [&_.woosw-btn]:p-0! [&_.woosw-btn]:text-tls-grey! [&_.woosw-btn]:[box-shadow:none]! [&_.woosw-btn]:[transition:color_0.2s_ease] [&_.woosw-btn]:before:content-[none]",
  "[&_.addonify-cp-button]:mt-0! [&_.addonify-cp-button]:inline-flex [&_.addonify-cp-button]:h-[38px] [&_.addonify-cp-button]:w-[40px] [&_.addonify-cp-button]:cursor-pointer [&_.addonify-cp-button]:items-center [&_.addonify-cp-button]:justify-center [&_.addonify-cp-button]:border-0 [&_.addonify-cp-button]:border-none [&_.addonify-cp-button]:border-current [&_.addonify-cp-button]:bg-transparent! [&_.addonify-cp-button]:bg-none! [&_.addonify-cp-button]:p-0! [&_.addonify-cp-button]:text-tls-grey! [&_.addonify-cp-button]:[box-shadow:none]! [&_.addonify-cp-button]:[transition:color_0.2s_ease] [&_.addonify-cp-button]:before:content-[none]",
  "[.kg-shop-view--list_&_.woosw-btn]:border-[1px]! [.kg-shop-view--list_&_.woosw-btn]:border-solid! [.kg-shop-view--list_&_.woosw-btn]:border-tls-grey! [.kg-shop-view--list_&_.addonify-cp-button]:border-[1px]! [.kg-shop-view--list_&_.addonify-cp-button]:border-solid! [.kg-shop-view--list_&_.addonify-cp-button]:border-tls-grey!",
  "[&_.woosw-btn:hover]:text-white! [.kg-shop-view--list_&_.woosw-btn:hover]:bg-tls-orange! [.kg-shop-view--list_&_.woosw-btn:hover]:bg-none! [.kg-shop-view--list_&_.addonify-cp-button:hover]:bg-tls-orange! [.kg-shop-view--list_&_.addonify-cp-button:hover]:bg-none!",
  "[&_.woosw-btn-icon::before]:text-[20px] [&_.woosw-btn-icon::before]:text-tls-muted [&_.woosw-btn-icon::before]:[transition:color_0.2s_ease] [.kg-shop-view--list_&_.woosw-btn-icon::before]:text-tls-grey [&_.woosw-btn:hover_.woosw-btn-icon::before]:text-tls-orange [.kg-shop-view--list_&_.woosw-btn:hover_.woosw-btn-icon::before]:text-white",
  "[&_.addonify-cp-icon]:inline-flex [&_.addonify-cp-icon]:items-center [&_.addonify-cp-icon]:justify-center [&_.addonify-cp-icon]:rounded-[50px] [&_.addonify-cp-icon]:border-[1px] [&_.addonify-cp-icon]:border-solid [&_.addonify-cp-icon]:border-current [&_.addonify-cp-icon]:p-[3px] [&_.addonify-cp-icon]:text-tls-muted [&_.addonify-cp-icon]:[transition:color_0.2s_ease]",
  "[.kg-shop-view--list_&_.addonify-cp-icon]:text-tls-grey [&_.addonify-cp-button:hover_.addonify-cp-icon]:text-tls-orange [&_.addonify-cp-icon_svg]:h-[14px] [&_.addonify-cp-icon_svg]:w-[14px] [&_.addonify-cp-icon_svg]:fill-current",
].join(" ");
