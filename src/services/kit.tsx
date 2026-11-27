import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useCarousel } from '../components/useCarousel';
import { CarouselControls } from '../components/CarouselControls';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrandLogo } from '../components/BrandLogo';
import { refCover, useReferences } from '../corporate/referenceStore';
import './kit.css';

gsap.registerPlugin(ScrollTrigger);
// Phones change height while the address bar slides; that must not re-measure every pinned scene.
ScrollTrigger.config({ ignoreMobileResize: true });

// Shared sections of the reference-matched service pages. Each page composes these with its own hero and specials.
// The desktop motion story also runs on phones with phone-sized distances; only a real reduced-motion preference reads a static page.
export const MOTION_QUERIES = {
  desktop: '(min-width: 1025px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1024px) and (prefers-reduced-motion: no-preference)',
};
export type MotionContext = { mobile: boolean };

export { Glyph } from '../components/Glyph';
import { Glyph } from '../components/Glyph';

// Two-tone section heading: a medium line and a 60% line, in either order.
export function Heading({ muted, strong, align = 'center', mutedFirst = false, as: Tag = 'h2' }: { muted?: string; strong: string; align?: 'center' | 'left'; mutedFirst?: boolean; as?: 'h1' | 'h2' }) {
  const a = <span className="mx-strong">{strong}</span>, b = muted && <span className="mx-muted">{muted}</span>;
  return <Tag className={'mx-h2 ' + align}>{mutedFirst ? <>{b}{b && <br/>}{a}</> : <>{a}{b && <br/>}{b}</>}</Tag>;
}
export function Intro({ children, heading }: { heading: ReactNode; children?: ReactNode }) {
  return <div className="mx-intro mx-reveal">{heading}{children && <p>{children}</p>}</div>;
}

// Page shell: shared motion, plus page-specific desktop motion passed by the page.
export function PentaPage({ className = '', motion, children }: { className?: string; motion?: (page: HTMLElement, context: MotionContext) => void; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const page = root.current;
    if (!page) return;
    // On phones criteria read as an accordion with only the first answer open.
    if (matchMedia('(max-width: 767px)').matches) page.querySelectorAll<HTMLDetailsElement>('.mx-criterion').forEach((item, i) => { item.open = i === 0; });
    const media = gsap.matchMedia();
    media.add(MOTION_QUERIES, context => {
      const { desktop, mobile } = context.conditions as { desktop: boolean; mobile: boolean };
      if (!desktop && !mobile) return;
      // Slogans fill line by line with the scroll; phones fill over a shorter, centred stretch.
      page.querySelectorAll<HTMLElement>('.mx-slogan').forEach(slogan => {
        if (slogan.closest('[data-own-fill]')) return;
        gsap.fromTo(slogan.querySelector('.mx-fill'), { backgroundSize: '0% 100%' }, {
          backgroundSize: '100% 100%', ease: 'none', scrollTrigger: { trigger: slogan, start: mobile ? 'top 85%' : 'top 80%', end: mobile ? 'bottom 40%' : 'bottom 20%', scrub: mobile ? .6 : 1.5 } });
      });
      // Boxes, columns and headings rise into place as they enter.
      page.querySelectorAll<HTMLElement>('.mx-reveal').forEach(el => gsap.from(el, { opacity: 0, y: mobile ? 36 : 80, duration: mobile ? .42 : .5, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top bottom', toggleActions: 'play none none none' } }));
      // Process cards: each covered card fades its content once the next one lands on the stack.
      page.querySelectorAll<HTMLElement>('.mx-steps').forEach(list => {
        const cards = Array.from(list.querySelectorAll<HTMLElement>('.mx-step'));
        cards.slice(1).forEach((card, i) => ScrollTrigger.create({ trigger: card, start: mobile ? 'top top+=140' : 'top top+=200', end: 'max',
          onToggle: self => cards[i].classList.toggle('passive', self.isActive) }));
      });
      motion?.(page, { mobile });
      return () => page.querySelectorAll('.mx-step.passive').forEach(card => card.classList.remove('passive'));
    });
    return () => media.revert();
  }, [motion]);
  return <div ref={root} className={'mx-page ' + className}>{children}</div>;
}

export function Topbar() {
  return <header className="mx-topbar mx-wrap"><a href="/" aria-label="DDO ana sayfa"><BrandLogo/></a></header>;
}
export function Crumb({ label, href }: { label: string; href: string }) {
  return <nav className="mx-crumb" aria-label="Sayfa yolu"><a href="/">Ana sayfa</a><span>/</span><a href={href} aria-current="page">{label}</a></nav>;
}
// Centred page heading block used by most reference heroes.
export function HeroCopy({ title, lead, crumb, href }: { title: ReactNode; lead?: ReactNode; crumb: string; href: string }) {
  return <div className="mx-hero-copy mx-wrap"><h1>{title}</h1>{lead && <p className="mx-lead">{lead}</p>}<Crumb label={crumb} href={href}/></div>;
}

export function FillSlogan({ children, className = '' }: { children: string; className?: string }) {
  return <div className={'mx-slogan mx-wrap ' + className}><p><span className="mx-fill">{children}</span></p></div>;
}

// Two columns on desktop; on phones the same boxes become a one-at-a-time rail with arrows.
export type BoxItem = readonly [string, string, string];
export function BoxSection({ heading, intro, items, folder = '' }: { heading: ReactNode; intro?: string; items: readonly BoxItem[]; folder?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const step = (d: number) => { const el = track.current; if (el) el.scrollBy({ left: d * el.clientWidth, behavior: 'smooth' }); };
  return <section className="mx-section mx-boxes">
    <div className="mx-section-glow" aria-hidden="true"/>
    <div className="mx-wrap narrow">
      <Intro heading={heading}>{intro}</Intro>
      <div className="mx-box-grid" ref={track}>{items.map(([title, text, image]) => <article key={title} className="mx-box mx-reveal">
        <div className="mx-box-inner"><img src={image.startsWith('/') ? image : `/services/${folder}/${image}.webp`} alt="" loading="lazy" decoding="async"/><h3>{title}</h3><p>{text}</p></div>
      </article>)}</div>
      <div className="mx-box-nav"><button className="mx-nav prev" aria-label="Önceki" onClick={() => step(-1)}><Glyph name="arrow"/></button><button className="mx-nav next" aria-label="Sonraki" onClick={() => step(1)}><Glyph name="arrow"/></button></div>
    </div>
  </section>;
}

// Curved carousel: the active card is flat and in front, neighbours turn their outer edges forward.
export type ToolItem = readonly [string, string, string];
export function ToolsSection({ heading, intro, items, start = Math.floor(items.length / 2) }: { heading: ReactNode; intro?: string; items: readonly ToolItem[]; start?: number }) {
  const [active, setActive] = useState(start);
  // A horizontal swipe over the cards turns the carousel; vertical page scroll stays native.
  const swipe = useRef<number | null>(null);
  const go = (d: number) => setActive(a => Math.max(0, Math.min(items.length - 1, a + d)));
  return <section className="mx-section mx-tools">
    <div className="mx-tools-glow" aria-hidden="true"/>
    <div className="mx-wrap">
      <Intro heading={heading}>{intro}</Intro>
      <div className="mx-carousel" onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}
        onPointerDown={e => { swipe.current = e.clientX; }} onPointerUp={e => { const dx = e.clientX - (swipe.current ?? e.clientX); swipe.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}
        onPointerCancel={() => { swipe.current = null; }}>
        <button className="mx-nav prev" aria-label="Önceki" disabled={active === 0} onClick={() => go(-1)}><Glyph name="arrow"/></button>
        <div className="mx-carousel-track" aria-live="polite">
          {items.map(([name, text, icon], i) => {
            const offset = i - active;
            return <article key={name} className="mx-tool" data-offset={Math.max(-3, Math.min(3, offset))} aria-hidden={Math.abs(offset) > 1} onClick={() => setActive(i)}
              style={{ '--offset': offset, '--abs': Math.abs(offset) } as CSSProperties}>
              <div className="mx-tool-badge"><Glyph name={icon}/><b>{name}</b></div>
              <p>{text}</p>
            </article>;
          })}
        </div>
        <button className="mx-nav next" aria-label="Sonraki" disabled={active === items.length - 1} onClick={() => go(1)}><Glyph name="arrow"/></button>
      </div>
    </div>
  </section>;
}

// Four columns with icons; an accordion on phones. With `images` every item becomes a picture card
// (four columns, two on tablets, a picture-beside-text row on phones) so the copy stays readable at every size.
// With `cards`, items are aligned square boxes (four columns, two on tablets, one on phones) with an icon, a title and the text.
export function CriteriaSection({ heading, intro, items, images, cards }: { heading: ReactNode; intro?: string; items: readonly ToolItem[]; images?: readonly string[]; cards?: boolean }) {
  return <section className="mx-section mx-criteria">
    <div className="mx-section-glow left" aria-hidden="true"/>
    <div className="mx-wrap">
      <Intro heading={heading}>{intro}</Intro>
      {cards ? <ul className="mx-gain-grid">{items.map(([title, text, icon], i) => <li key={title} className="mx-gain mx-reveal">
        <span className="mx-gain-no">{String(i + 1).padStart(2, '0')}</span><span className="mx-icon"><Glyph name={icon}/></span><h3>{title}</h3><p>{text}</p>
      </li>)}</ul> : images ? <div className="mx-crit-cards">{items.map(([title, text, icon], i) => <article key={title} className="mx-crit-card mx-reveal">
        <div className="mx-crit-photo"><img src={images[i % images.length]} alt="" loading="lazy" decoding="async"/><span className="mx-icon"><Glyph name={icon}/></span></div>
        <div className="mx-crit-copy"><h3>{title}</h3><p>{text}</p></div>
      </article>)}</div> :
      <div className="mx-criteria-grid" style={{ '--cols': Math.min(4, items.length) } as CSSProperties}>{items.map(([title, text, icon]) => <details key={title} className="mx-criterion mx-reveal" open>
        <summary><span className="mx-icon"><Glyph name={icon}/></span><h3>{title}</h3><Glyph name="chevron" className="mx-chevron"/></summary><p>{text}</p>
      </details>)}</div>}
    </div>
  </section>;
}

// Tall coloured cards on a swipe track (useCarousel): native swipe and trackpad, arrows and a position readout on every
// screen size, mouse drag and arrow keys on desktop. A card opens its text on hover, focus or a tap.
export type ApproachItem = readonly [string, string, string, string, 'sky' | 'violet' | 'teal' | 'deep' | 'gold' | 'graphite'];
export function Approaches({ strong, muted, items, image }: { strong: string; muted: string; items: readonly ApproachItem[]; image?: (i: number) => string | undefined }) {
  const track = useRef<HTMLDivElement>(null), id = useId();
  const [opened, setOpened] = useState(-1);
  const carousel = useCarousel(track);
  const progress = carousel.count > 1 ? carousel.index / (carousel.count - 1) : 0;
  return <section className="mx-section mx-why" aria-roledescription="carousel" aria-label={`${strong} ${muted}`}>
    <div className="mx-wrap mx-why-head">
      <Heading strong={strong} muted={muted} align="left"/>
      <div className="mx-progress" aria-hidden="true"><i style={{ '--p': progress } as CSSProperties}/></div>
      <CarouselControls className="mx-why-nav" label={`${strong} ${muted}`} controls={id} {...carousel}/>
    </div>
    <div className="mx-why-track" id={id} ref={track} tabIndex={0} role="group" aria-label="Kartlar — ok tuşlarıyla gezinin" {...carousel.handlers}>
      {items.map(([label, title, text, icon, tone], i) => <article key={label + title} className={'mx-why-card ' + tone + (image?.(i) ? ' has-photo' : '')} data-open={opened === i}
        aria-roledescription="kart" aria-label={`${i + 1} / ${items.length}`} onClick={() => setOpened(o => o === i ? -1 : i)}>
        {image?.(i) ? <img className="mx-why-photo" src={image(i)} alt="" loading="lazy"/> : <Glyph name={icon} className="mx-why-mark"/>}
        <div className="mx-why-copy"><span className="mx-why-icon"><Glyph name={icon}/></span><h3><b>{label}{label && ':'}</b> {title}</h3><p>{text}</p></div>
      </article>)}
    </div>
  </section>;
}

// Sticky cards stacking with a 28px step.
export function StepsSection({ heading, intro, items }: { heading: ReactNode; intro?: string; items: readonly ToolItem[] }) {
  return <section className="mx-section mx-process">
    <div className="mx-wrap narrow">
      <Intro heading={heading}>{intro}</Intro>
      <div className="mx-steps">{items.map(([title, text, icon], i) => <div key={title} className="mx-step" style={{ zIndex: i + 1, '--i': i } as CSSProperties}>
        <div className="mx-step-card"><div className="mx-step-content">
          <div className="mx-step-head"><span className="mx-icon large"><Glyph name={icon}/></span><h3>{title}</h3><small>Adım {i + 1}</small></div>
          <p>{text}</p>
        </div></div>
      </div>)}</div>
    </div>
  </section>;
}

export function FaqSection({ heading, items }: { heading: ReactNode; items: readonly (readonly [string, string])[] }) {
  return <section className="mx-section mx-faq">
    <div className="mx-wrap narrow">
      <Intro heading={heading}/>
      <div className="mx-faq-list">{items.map(([q, a], i) => <details key={q} className="mx-reveal" open={i === 0}><summary><h3>{q}</h3><span className="mx-plus" aria-hidden="true"/></summary><p>{a}</p></details>)}</div>
    </div>
  </section>;
}

export function RefsSection({ strong = 'Referanslarımız', muted = 'DDO' }: { strong?: string; muted?: string }) {
  const projects = useReferences();
  return <section className="mx-section mx-refs">
    <div className="mx-wrap narrow">
      <div className="mx-refs-head mx-reveal"><Heading muted={muted} strong={strong} mutedFirst align="left"/><a className="mx-button ghost" href="/referanslar">Tüm referanslar<Glyph name="arrow"/></a></div>
      <div className="mx-refs-grid">{(projects ?? []).slice(0, 3).map(p => <a key={p.slug} className="mx-ref" href={'/referanslar/' + p.slug}>
        <div className="mx-ref-image"><img src={refCover(p)} alt={p.cover?.alt ?? ''} loading="lazy"/></div>
        <small>{p.disciplines.join(' / ')}</small><h3>{p.title}</h3>
      </a>)}</div>
    </div>
  </section>;
}

export { OperatorClosing as Closing } from '../components/OperatorClosing';

// Featured references: centred heading with a button, then a wide carousel of large project images.
export function FeaturedRefs({ muted = 'Öne Çıkan', strong = 'Referanslarımız ile Tanışın', exclude }: { muted?: string; strong?: string; exclude?: string }) {
  const track = useRef<HTMLDivElement>(null);
  // Each published project appears once; the list never repeats a project to look fuller.
  const list = (useReferences() ?? []).filter(p => p.slug !== exclude).slice(0, 6);
  // Start on the second card so a neighbour shows on both sides, as on the reference.
  useLayoutEffect(() => { const el = track.current; const card = el?.firstElementChild as HTMLElement | null; if (el && card && list.length > 2) el.scrollLeft = card.offsetWidth; }, [list.length]);
  const step = (d: number) => { const el = track.current; const card = el?.firstElementChild as HTMLElement | null; if (el && card) el.scrollBy({ left: d * card.offsetWidth, behavior: 'smooth' }); };
  return <section className="mx-section mx-featured">
    <div className="mx-wrap mx-featured-head mx-reveal">
      <Heading muted={muted} strong={strong} mutedFirst/>
      <div className="mx-featured-nav"><button className="mx-nav prev" aria-label="Önceki" onClick={() => step(-1)}><Glyph name="arrow"/></button><a className="mx-button light" href="/referanslar">Tüm Referanslar</a><button className="mx-nav next" aria-label="Sonraki" onClick={() => step(1)}><Glyph name="arrow"/></button></div>
    </div>
    <div className="mx-featured-track" ref={track} data-count={list.length}>{list.map(p => <a key={p.slug} className="mx-featured-item" href={'/referanslar/' + p.slug}>
      <div className="mx-featured-image"><img src={refCover(p)} alt={p.cover?.alt ?? ''} loading="lazy"/></div>
      <div className="mx-featured-caption"><h3>{p.title}</h3><small>{p.disciplines.join(' / ')}</small></div>
    </a>)}</div>
  </section>;
}
