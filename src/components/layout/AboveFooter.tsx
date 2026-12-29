// src/components/layout/AboveFooter.tsx
import Image from "next/image";
import { getGlobal } from "@/lib/wpGlobal";
import { wpImage } from "@/lib/wpUrl";
import { createHash } from "node:crypto";
import { FacebookIcon } from "./Icons";
import { TOOLTIP } from "./footerStyles";

// A payment icon bigger than this is sent as a file (/api/footer-icon/), not inline on every page
const BIG_ICON = 4096;
const hash = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 10);
const svgSize = (svg: string) => {
  const tag = svg.slice(0, svg.indexOf(">"));
  const n = (a: string) => Number(tag.match(new RegExp(`\\s${a}="(\\d+(?:\\.\\d+)?)"`))?.[1]) || undefined;
  return { width: n("width") ?? 64, height: n("height") ?? 39 };
};

const COL = "flex flex-col items-center justify-center px-5 py-10 text-center";
const PAY = `${TOOLTIP} inline-flex h-10 min-w-16 items-center justify-center rounded-[4px] bg-white [&_img]:block [&_img]:w-auto [&_img]:object-contain`;

// Logo + address + social, delivery text + payment icons (ACF options in WP)
export default async function AboveFooter() {
  const { footer } = await getGlobal();
  return (
    <section className="mx-0 w-full max-w-full bg-tls-footer">
      <div className="grid grid-cols-[1fr_1fr] px-0 py-5 max-760:grid-cols-[1fr]">
        <div className={`${COL} border-r border-tls-border bg-tls-panel max-760:border-r-0 max-760:border-b`}>
          {footer.logo && <Image className="mb-[30px] block h-auto w-[200px] max-w-full" src={wpImage(footer.logo)} alt="The Learning Store" width={200} height={110} sizes="200px" />}
          <p className="mb-[5px] text-[16px] text-tls-slate">
            {footer.address}
            <br />
            {footer.phone && <a className="text-tls-slate no-underline" href={footer.phoneHref}>Tel: {footer.phone}</a>}
          </p>
          <div>
            {footer.socials.map((s) => (
              <a key={s.name} className={`${TOOLTIP} inline-flex h-10 w-10 items-center justify-center rounded-full text-tls-blue transition-[background,color,border-color] duration-300 ease-[ease] hover:border-white hover:bg-tls-blue hover:text-white focus:border-white focus:bg-tls-blue focus:text-white [&_svg]:block`} href={s.href} target="_blank" rel="noopener noreferrer" data-tooltip={s.name} aria-label={s.name}>
                {/* Icon markup is trusted HTML from our own WP options page */}
                {s.icon ? <span dangerouslySetInnerHTML={{ __html: s.icon }} /> : <FacebookIcon />}
              </a>
            ))}
          </div>
        </div>
        <div className={`${COL} bg-tls-blue`}>
          <p className="text-[30px] leading-none font-bold text-white">{footer.deliveryText}</p>
          <div className="flex flex-wrap items-center justify-center gap-[15px]">
            {footer.payments.map((p) =>
              p.icon.length > BIG_ICON && p.icon.startsWith("<svg") ? (
                <span key={p.name} className={PAY} data-tooltip={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG file from our own route, no optimizer needed */}
                  <img src={`/api/footer-icon/?n=${encodeURIComponent(p.name)}&v=${hash(p.icon)}`} alt={p.name} {...svgSize(p.icon)} loading="lazy" decoding="async" />
                </span>
              ) : (
                <span key={p.name} className={PAY} data-tooltip={p.name} dangerouslySetInnerHTML={{ __html: p.icon }} />
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
