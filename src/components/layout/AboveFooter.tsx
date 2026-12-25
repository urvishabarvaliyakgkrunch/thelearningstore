// src/components/layout/AboveFooter.tsx
import Image from "next/image";
import { getGlobal } from "@/lib/wpGlobal";
import { wpImage } from "@/lib/wpUrl";
import { createHash } from "node:crypto";
import { FacebookIcon } from "./Icons";

// A payment icon bigger than this is sent as a file (/api/footer-icon/), not inline on every page
const BIG_ICON = 4096;
const hash = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 10);
const svgSize = (svg: string) => {
  const tag = svg.slice(0, svg.indexOf(">"));
  const n = (a: string) => Number(tag.match(new RegExp(`\\s${a}="(\\d+(?:\\.\\d+)?)"`))?.[1]) || undefined;
  return { width: n("width") ?? 64, height: n("height") ?? 39 };
};

// Logo + address + social, delivery text + payment icons (ACF options in WP)
export default async function AboveFooter() {
  const { footer } = await getGlobal();
  return (
    <section className="tls-above-footer">
      <div className="tls-above-footer__grid">
        <div className="tls-above-footer__col tls-above-footer__col--info">
          {footer.logo && <Image className="tls-above-footer__logo" src={wpImage(footer.logo)} alt="The Learning Store" width={200} height={110} sizes="200px" />}
          <p className="tls-above-footer__address">
            {footer.address}
            <br />
            {footer.phone && <a href={footer.phoneHref}>Tel: {footer.phone}</a>}
          </p>
          <div className="tls-above-footer__socials">
            {footer.socials.map((s) => (
              <a key={s.name} className="tls-above-footer__social" href={s.href} target="_blank" rel="noopener noreferrer" data-tooltip={s.name} aria-label={s.name}>
                {/* Icon markup is trusted HTML from our own WP options page */}
                {s.icon ? <span dangerouslySetInnerHTML={{ __html: s.icon }} /> : <FacebookIcon />}
              </a>
            ))}
          </div>
        </div>
        <div className="tls-above-footer__col tls-above-footer__col--delivery">
          <p className="tls-above-footer__delivery-text">{footer.deliveryText}</p>
          <div className="tls-above-footer__payments">
            {footer.payments.map((p) =>
              p.icon.length > BIG_ICON && p.icon.startsWith("<svg") ? (
                <span key={p.name} className="tls-above-footer__pay" data-tooltip={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG file from our own route, no optimizer needed */}
                  <img src={`/api/footer-icon/?n=${encodeURIComponent(p.name)}&v=${hash(p.icon)}`} alt={p.name} {...svgSize(p.icon)} loading="lazy" decoding="async" />
                </span>
              ) : (
                <span key={p.name} className="tls-above-footer__pay" data-tooltip={p.name} dangerouslySetInnerHTML={{ __html: p.icon }} />
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
