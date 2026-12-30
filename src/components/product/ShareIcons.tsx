// src/components/product/ShareIcons.tsx
// Share buttons. In WP the AddToAny script draws them (32px square, white glyph on blue); the same markup and the same
// glyphs (viewBox 0 0 32 32) are written out here, so all six icons are exactly the same size.
import { SHARE as SHARE_BOX, SHARE_ICON, SHARE_LINK, SHARE_SVG } from "./productCartStyles";

const enc = encodeURIComponent;

const SHARE: { key: string; href: (u: string, t: string) => string; paths: { d: string; evenodd?: boolean }[] }[] = [
  {
    key: "facebook",
    href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`,
    paths: [{ d: "M28 16c0-6.627-5.373-12-12-12S4 9.373 4 16c0 5.628 3.875 10.35 9.101 11.647v-7.98h-2.474V16H13.1v-1.58c0-4.085 1.849-5.978 5.859-5.978.76 0 2.072.15 2.608.298v3.325c-.283-.03-.775-.045-1.386-.045-1.967 0-2.728.745-2.728 2.683V16h3.92l-.673 3.667h-3.247v8.245C23.395 27.195 28 22.135 28 16" }],
  },
  {
    key: "x",
    href: (u, t) => `https://twitter.com/intent/tweet?url=${enc(u)}&text=${enc(t)}`,
    paths: [{ d: "M21.751 7h3.067l-6.7 7.658L26 25.078h-6.172l-4.833-6.32-5.531 6.32h-3.07l7.167-8.19L6 7h6.328l4.37 5.777L21.75 7Zm-1.076 16.242h1.7L11.404 8.74H9.58l11.094 14.503Z" }],
  },
  {
    key: "pinterest",
    href: (u, t) => `https://pinterest.com/pin/create/button/?url=${enc(u)}&description=${enc(t)}`,
    paths: [{ d: "M15.995 4C9.361 4 4 9.37 4 15.995c0 5.084 3.16 9.428 7.622 11.176-.109-.948-.198-2.41.039-3.446.217-.938 1.402-5.963 1.402-5.963s-.356-.72-.356-1.777c0-1.668.968-2.912 2.172-2.912 1.027 0 1.52.77 1.52 1.688 0 1.027-.65 2.567-.996 3.998-.287 1.195.602 2.172 1.777 2.172 2.132 0 3.771-2.25 3.771-5.489 0-2.873-2.063-4.877-5.015-4.877-3.416 0-5.42 2.557-5.42 5.203 0 1.027.395 2.132.888 2.735a.36.36 0 0 1 .08.345c-.09.375-.297 1.195-.336 1.363-.05.217-.178.266-.405.158-1.481-.711-2.409-2.903-2.409-4.66 0-3.781 2.745-7.257 7.928-7.257 4.156 0 7.394 2.962 7.394 6.931 0 4.137-2.606 7.464-6.22 7.464-1.214 0-2.36-.632-2.744-1.383l-.75 2.854c-.267 1.046-.998 2.35-1.491 3.149a12 12 0 0 0 3.554.533C22.629 28 28 22.63 28 16.005 27.99 9.37 22.62 4 15.995 4" }],
  },
  {
    key: "whatsapp",
    href: (u, t) => `https://api.whatsapp.com/send?text=${enc(`${t} ${u}`)}`,
    paths: [{ evenodd: true, d: "M16.21 4.41C9.973 4.41 4.917 9.465 4.917 15.7c0 2.134.592 4.13 1.62 5.832L4.5 27.59l6.25-2.002a11.24 11.24 0 0 0 5.46 1.404c6.234 0 11.29-5.055 11.29-11.29 0-6.237-5.056-11.292-11.29-11.292m0 20.69c-1.91 0-3.69-.57-5.173-1.553l-3.61 1.156 1.173-3.49a9.35 9.35 0 0 1-1.79-5.512c0-5.18 4.217-9.4 9.4-9.4s9.397 4.22 9.397 9.4c0 5.188-4.214 9.4-9.398 9.4zm5.293-6.832c-.284-.155-1.673-.906-1.934-1.012-.265-.106-.455-.16-.658.12s-.78.91-.954 1.096c-.176.186-.345.203-.628.048-.282-.154-1.2-.494-2.264-1.517-.83-.795-1.373-1.76-1.53-2.055s0-.445.15-.584c.134-.124.3-.326.45-.488.15-.163.203-.28.306-.47.104-.19.06-.36-.005-.506-.066-.147-.59-1.587-.81-2.173-.218-.586-.46-.498-.63-.505-.168-.007-.358-.038-.55-.045-.19-.007-.51.054-.78.332-.277.274-1.05.943-1.1 2.362-.055 1.418.926 2.826 1.064 3.023.137.2 1.874 3.272 4.76 4.537 2.888 1.264 2.9.878 3.43.85.53-.027 1.734-.633 2-1.297s.287-1.24.22-1.363c-.07-.123-.26-.203-.54-.357z" }],
  },
  {
    key: "email",
    href: (u, t) => `mailto:?subject=${enc(t)}&body=${enc(u)}`,
    paths: [{ d: "M27 21.775v-9.9s-10.01 6.985-10.982 7.348C15.058 18.878 5 11.875 5 11.875v9.9c0 1.375.293 1.65 1.65 1.65h18.7c1.393 0 1.65-.242 1.65-1.65m-.017-11.841c0-1.002-.291-1.359-1.633-1.359H6.65c-1.38 0-1.65.429-1.65 1.43l.016.154s9.939 6.842 11 7.216C17.14 16.941 27 10.005 27 10.005z" }],
  },
];

export default function ShareIcons({ url, title }: { url: string; title: string }) {
  return (
    <div className={`kg-sp-share a2a_kit a2a_kit_size_32 a2a_default_style ${SHARE_BOX}`}>
      <a className={`a2a_dd ${SHARE_LINK}`} href={`https://www.addtoany.com/share#url=${enc(url)}&title=${enc(title)}`} target="_blank" rel="noopener noreferrer" aria-label="Share">
        <span className={`a2a_svg a2a_s__default a2a_s_a2a ${SHARE_ICON}`} style={{ backgroundColor: "#0166ff" }}>
          <svg className={SHARE_SVG} focusable="false" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#FFF"><path d="M14 7h4v18h-4z" /><path d="M7 14h18v4H7z" /></g></svg>
        </span>
      </a>
      {SHARE.map((s) => (
        <a key={s.key} className={`a2a_button_${s.key} ${SHARE_LINK}`} href={s.href(url, title)} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${s.key}`}>
          <span className={`a2a_svg a2a_s__default a2a_s_${s.key} ${SHARE_ICON}`}>
            <svg className={SHARE_SVG} focusable="false" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
              {s.paths.map((p) => <path key={p.d.slice(0, 12)} fill="#fff" fillRule={p.evenodd ? "evenodd" : undefined} d={p.d} />)}
            </svg>
          </span>
        </a>
      ))}
    </div>
  );
}
