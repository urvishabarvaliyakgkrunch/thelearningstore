// src/components/layout/AboveFooter.tsx
import Image from "next/image";
import { getGlobal } from "@/lib/wpGlobal";
import { wpImage } from "@/lib/wpUrl";
import { FacebookIcon } from "./Icons";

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
            {footer.payments.map((p) => (
              <span key={p.name} className="tls-above-footer__pay" data-tooltip={p.name} dangerouslySetInnerHTML={{ __html: p.icon }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
