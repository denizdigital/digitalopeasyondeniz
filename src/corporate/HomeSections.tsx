import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useCarousel } from '../components/useCarousel';
import gsap from 'gsap';
import { BrandLogo } from '../components/BrandLogo';
import { Glyph, SERVICE_GLYPH } from '../components/Glyph';
import { servicePath } from '../config/experience';
import { BlindSpot } from './BlindSpot';
import { services } from './content';
import { postCover, usePosts } from './postStore';
import { refCover, useHomeReferences, type RefCard } from './referenceStore';
import { HOME_IMAGES } from './assets';
import './homeSections.css';

const serviceImages: Record<typeof services[number]['id'], string> = {
  meta: '/services/meta.webp', ads: '/services/ads.webp', software: '/services/software.webp',
  drone: '/worlds/drone.webp', creative: '/worlds/camera.webp', seo: '/services/seo.webp',
  commerce: '/worlds/product.webp', automation: '/services/automation.webp', brand: '/brand/identity-table.webp',
};

function CardRail({id, title, href, linkText, children}: {
  id: string; title: string; href?: string; linkText?: string; children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const carousel = useCarousel(track);
  return <section className="home-rail" aria-labelledby={id + '-title'} aria-roledescription="carousel">
    <div className="co-wrap"><header className="home-rail-head">
      <h2 id={id + '-title'}>{title}</h2>{href && linkText && <a className="home-index" href={href}>{linkText}</a>}
      <div className="home-arrows"><button aria-label={title + ' — önceki kart'} aria-controls={id} disabled={carousel.first} onClick={() => carousel.step(-1)}>←</button>
      <button aria-label={title + ' — sonraki kart'} aria-controls={id} disabled={carousel.last} onClick={() => carousel.step(1)}>→</button></div>
    </header>
    <div className="home-track" id={id} ref={track} tabIndex={0} role="group" aria-label={title + ' — ok tuşlarıyla gezinin'} {...carousel.handlers}>{children}</div></div>
  </section>;
}

// Three projects chosen in /admin: one tall card on the left, two square cards stacked on the right.
// An empty slot stays visibly empty; a project is never repeated to fill it.
const SLOT_NAMES = ['home-ref-lead', 'home-ref-top', 'home-ref-bottom'];
function RefSlot({ project, slot }: { project: RefCard | null; slot: number }) {
  if (!project) return <div className={'home-ref home-ref-empty ' + SLOT_NAMES[slot]}>
    <div className="home-ref-cover"><BrandLogo/></div><div className="home-ref-info"><small>Referans alanı</small><h3>Yeni proje eklenecek</h3></div>
  </div>;
  return <a className={'home-ref ' + SLOT_NAMES[slot]} href={'/referanslar/' + project.slug}>
    <div className="home-ref-cover"><img src={refCover(project)} alt={project.cover?.alt ?? ''} loading="lazy" decoding="async"/></div>
    <div className="home-ref-info"><small>{project.kind || project.disciplines.join(' + ')}</small><h3>{project.title}<span aria-hidden="true"> ↗</span></h3></div>
  </a>;
}
function HomeReferences() {
  const slots = useHomeReferences();
  const grid = useRef<HTMLDivElement>(null);
  // Once the chosen projects have arrived, each cover opens from an inset frame as it scrolls in (reversible).
  useLayoutEffect(() => {
    if (!slots || !grid.current) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      grid.current!.querySelectorAll<HTMLElement>('a.home-ref').forEach(card => {
        const scroll = { trigger: card, start: 'top 96%', end: 'center 58%', scrub: .6 };
        gsap.fromTo(card, { clipPath: 'inset(10% 7% 10% 7% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: scroll });
        gsap.fromTo(card.querySelector('img'), { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { ...scroll } });
      });
    });
    return () => media.revert();
  }, [slots]);
  return <section className="home-refs" aria-labelledby="home-refs-title"><div className="co-wrap">
    <header className="home-refs-head"><h2 id="home-refs-title">Referanslarımız</h2><a className="home-index" href="/referanslar">Tüm referanslar</a></header>
    <div className="home-ref-grid" ref={grid} aria-busy={slots === null}>{[0, 1, 2].map(i => <RefSlot key={i} slot={i} project={slots?.[i] ?? null}/>)}</div>
  </div></section>;
}

const team = [
  ['software', 'UI/UX ve yazılım', 'Alıcının ürünü bulduğu, seçenekleri karşılaştırdığı ve teklif istediği mobil akış.'],
  ['seo', 'SEO & GEO', 'Müşterinin kullandığı terimlere ve sorduğu teknik sorulara karşılık veren, yapay zekâ aramalarında da anlaşılır sayfalar.'],
  ['creative', 'Kreatif prodüksiyon', 'Ürünün malzemesini, ölçeğini ve kullanımını anlatan çekimler.'],
  ['automation', 'Otomasyon', 'Taleple birlikte ürün bilgisini de satış ekibine ileten iş akışı.'],
] as const;

// "Who is behind a product page": the panel's background turns to the picture of the service under the pointer or the
// keyboard focus (desktop), or of the square last tapped (touch). Pictures load once the panel is near the viewport;
// switching is a CSS opacity change between already-loaded layers, so fast hovering cannot race or flicker.
function WhySystem() {
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div className="why-panel why-system" ref={panel} data-active={active ?? 'team'}
    onPointerLeave={e => { if (e.pointerType === 'mouse') setActive(null); }}>
    <div className="why-bgs" data-pan="" aria-hidden="true">
      <img className="why-bg" data-on={active === null} src={HOME_IMAGES.whyTeam} alt="" loading="lazy" decoding="async"/>
      {near && team.map(([id]) => <img key={id} className="why-bg" data-on={active === id} src={HOME_IMAGES.whyServices[id]} alt="" decoding="async"/>)}
    </div>
    <div className="why-panel-copy"><h3>Bir ürün sayfasının arkasında kimler var?</h3>
      <p>Bir üretici için işe alıcının sorularıyla başlarız. Hangi ölçüyü arıyor? Malzemeyi yakından görmesi gerekiyor mu? Teklif isteyen kişiyle kim görüşecek?</p></div>
    <ul className="why-services">{team.map(([id, label, body]) => <li key={id} data-reveal data-on={active === id}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(id); }}
      onFocus={() => setActive(id)}
      onClick={e => { if (!(e.target as HTMLElement).closest('a')) setActive(a => a === id ? null : id); }}>
      <span className="why-icon"><Glyph name={SERVICE_GLYPH[id]}/></span>
      <h4><a href={servicePath(id)}>{label}<span aria-hidden="true"> ↗</span></a></h4><p>{body}</p></li>)}</ul>
  </div>;
}

export function HomeSections() {
  const posts = usePosts();
  return <>
    <CardRail id="hizmet-kartlari" title="Hizmetlerimiz">
      {services.map(service => <a className="home-service" key={service.id} href={servicePath(service.id)}>
        <img src={serviceImages[service.id]} alt="" loading="lazy" decoding="async"/>
        <div><BrandLogo/><small>{service.category}</small><h3>{service.name}</h3></div><span aria-hidden="true">↗</span>
      </a>)}
    </CardRail>

    <HomeReferences/>
    <BlindSpot/>

    <CardRail id="blog-kartlari" title="Son yazılar" href="/blog" linkText="Blog">
      {(posts ?? []).map(post => <a className="home-post" href={'/blog/' + post.slug} key={post.slug}>
        <img src={postCover(post)} alt="" loading="lazy" decoding="async"/>
        <div><small>{post.category}</small><h3>{post.title}</h3></div>
      </a>)}
    </CardRail>

    <article className="home-why" aria-labelledby="neden-ddo"><div className="co-wrap">
      <header className="why-intro"><h2 id="neden-ddo">Dijital operasyonlarınız için <em>neden DDO?</em></h2>
        <p><span className="co-fill" data-fill>Bir müşteri sizi aramada bulur, reklamınıza dokunur ve bir ürün hakkında soru sorar. DDO’da bu yolculuğu tek ekip planlar. Reklamda verdiğiniz söz, mobilde açılan sayfa ve satış ekibine ulaşan bilgi birbirini tamamlar.</span></p></header>
      <WhySystem/>
      <div className="why-panel why-after">
        <div className="why-bgs" data-pan="" aria-hidden="true"><img className="why-bg" src={HOME_IMAGES.whyAfter} alt="" loading="lazy" decoding="async"/>
          <img className="why-bg why-bg-alt" src={HOME_IMAGES.whyAfterHover} alt="" loading="lazy" decoding="async"/></div>
        <div className="why-panel-copy"><h3>Yayından sonra</h3><p>Bir reklam tıklanıyor ama sipariş gelmiyorsa müşterinin geçtiği yolu telefonda deneriz. Fiyat bilgisinden teslimat adımına kadar nerede duraksadığını inceler, ilk iyileştirmeyi orada yaparız.</p>
          <a href="/iletisim">Projenizi görüşelim ↗</a></div>
      </div>
    </div></article>
  </>;
}
