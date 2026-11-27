import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Approaches, BoxSection, Closing, CriteriaSection, Crumb, FillSlogan, Heading, PentaPage, Topbar, type ApproachItem, type MotionContext } from './kit';
import { originals } from '../corporate/content';
import { refCover, useReferences } from '../corporate/referenceStore';
import { CREATIVE } from '../corporate/assets';
import './pages.css';

// Reference-matched layout of the video production page, used for DDO's creative production service.
const wall = ['/worlds/camera.webp', '/services/lens.webp', '/worlds/product.webp', '/worlds/drone.webp', '/concepts/design.webp', '/services/workspace.webp', '/brand/identity-studio.webp', '/services/print.webp',
  '/concepts/manage.webp', '/services/type.webp', '/brand/identity-table.webp', '/concepts/develop.webp', '/services/editor.webp', '/concepts/character.webp', '/services/architecture.webp', '/concepts/freedom.webp'];

const services = [
  ['Kurumsal Tanıtım Filmleri', 'Markanızın neyi, neden ve nasıl yaptığını anlatan kısa filmleri senaryodan kurguya kadar üretiriz.', '/brand/tiles/creative.webp'],
  ['Ürün ve Hizmet Tanıtım Videoları', 'Ürünün kullanımını ve farkını gösteren videoları web sitesi, reklam ve sunumlar için ayrı kesitlerle hazırlarız.', '/services/meta/box-video.webp'],
  ['Etkinlik ve Organizasyon Çekimleri', 'Lansman, fuar ve etkinliklerinizi aynı gün paylaşılabilecek kısa kurgularla belgeleriz.', '/services/meta/box-image.webp'],
  ['Sosyal Medya İçin Video İçerik', 'Reels, hikâye ve kısa video formatları için dikey çekimler ve seri içerikler üretiriz.', '/services/meta/box-story.webp'],
] as const;

const solutions = [
  ['Ön Görüşme ve İhtiyaç Analizi', 'Videonun nerede yayınlanacağını ve izleyiciden ne beklediğimizi baştan belirleriz.', 'chat'],
  ['Konsept ve Senaryo', 'Anlatım fikrini, sahne listesini ve metni onayınıza sunarız.', 'pen'],
  ['Teknik Ekipman ve Ekip', 'Projenin ölçeğine uygun kamera, ışık, ses ve drone ekibini planlarız.', 'camera'],
  ['Mekân ve Çekim Planı', 'Mekân keşfi, çekim izinleri ve günlük çekim akışını hazırlarız.', 'calendar'],
  ['Prodüksiyon', 'Çekimi plan üzerinden yürütür, her sahneyi kullanım yerine göre kadrajlarız.', 'film'],
  ['Kurgu ve Renk', 'Kurgu, renk düzenleme ve grafik animasyonları tek bir dilde birleştiririz.', 'layers'],
  ['Ses ve Seslendirme', 'Müzik, ses tasarımı ve seslendirmeyi yayın kanalına uygun seviyede hazırlarız.', 'mic'],
  ['Teslim ve Formatlar', 'Videoyu web, sosyal medya ve sunum için gereken tüm oran ve boyutlarda teslim ederiz.', 'check'],
] as const;

const approaches: readonly ApproachItem[] = [
  ['', 'İlk Görüşme ve İhtiyaç Analizi', 'Hedef kitleyi, yayın kanalını ve videonun tek cümlelik mesajını birlikte belirleriz.', 'chat', 'violet'],
  ['', 'Konsept Geliştirme ve Planlama', 'Senaryo, sahne listesi ve çekim takvimini onayınızla kesinleştiririz.', 'pen', 'sky'],
  ['', 'Prodüksiyon', 'Çekim gününü plana bağlı yürütür, ek kesitleri sosyal medya için ayrıca çekeriz.', 'camera', 'deep'],
  ['', 'Post-Prodüksiyon', 'Kurgu, renk, ses ve grafikleri tamamlar, iki revizyon turuyla son hâline getiririz.', 'film', 'gold'],
  ['', 'Yayın ve Dağıtım', 'Videoyu kanallara göre keser, kapak ve altyazılarıyla birlikte teslim ederiz.', 'globe', 'teal'],
] as const;

const studies = originals.map(o => ({ href: '/ddo-originals/' + o.slug, title: o.title, kind: o.kind, tag: 'DDO Originals', image: o.image === 'sphere' ? '/brand/ddo-shell.webp' : '/worlds/' + o.image + '.webp' }));

// Muted background loop behind the statement. Plays only while visible and never with reduced motion; if autoplay is
// refused, or no footage has been delivered yet (assets.ts), the poster stays. There are no visible controls by design.
function LoopBackdrop() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Reduced motion and data-saver keep the still poster; the clip never autoplays with sound and stops off screen.
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const reduce = saveData || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const phone = typeof matchMedia === 'function' && matchMedia('(max-width: 767px)').matches;
  const source = CREATIVE.loop && (phone ? CREATIVE.loop.mobile ?? CREATIVE.loop.desktop : CREATIVE.loop.desktop);
  useEffect(() => {
    const el = video.current;
    if (!el || reduce) return;
    el.muted = true;
    let inView = false;
    const sync = () => { if (inView && !document.hidden) el.play().then(() => setPlaying(true), () => setPlaying(false)); else el.pause(); };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: .15 });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); el.pause(); };
  }, [reduce, source]);
  return <div className="cv-lit-image" aria-hidden="true" data-playing={playing}>
    <img src={CREATIVE.poster} alt="" loading="lazy"/>
    {source && !reduce && <video ref={video} src={source} poster={CREATIVE.poster} muted loop playsInline preload="metadata" disablePictureInPicture
      controls={false} tabIndex={-1} onError={() => setPlaying(false)}/>}
  </div>;
}

export function CreativePage() {
  const refs = useReferences();
  const works = [...(refs ?? []).filter(p => p.category === 'creative').map(p => ({ href: '/referanslar/' + p.slug, title: p.title, kind: p.kind, tag: p.disciplines[0] ?? 'Referans', image: refCover(p) })), ...studies];
  const motion = useCallback((page: HTMLElement, { mobile }: MotionContext) => {
    const hero = page.querySelector<HTMLElement>('.cv-hero')!;
    // The tilted footage wall flattens as it reaches the middle of the screen; its tiles settle from a stretch.
    gsap.timeline({ scrollTrigger: { trigger: hero.querySelector('.cv-wall'), start: 'top+=25% center', end: 'bottom-=25% center', scrub: true } })
      .to(hero.querySelector('.cv-wall-inner'), { rotateX: 0, rotateZ: 0, scale: 1, yPercent: 0, duration: .5, ease: 'none' }, 0)
      .from(hero.querySelectorAll('.cv-tile img'), { scaleY: 1.1, duration: .5, ease: 'none' }, 0);
    gsap.to(hero.querySelector('.mx-hero-copy'), { opacity: 0, yPercent: -50, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: mobile ? 'top+=220 top' : 'top+=326 top', scrub: mobile ? .6 : 1.25 } });
    // The photograph opens from a soft circle while the slogan fills.
    const lit = page.querySelector<HTMLElement>('.cv-lit')!;
    gsap.fromTo(lit.querySelector('.cv-lit-image'), { '--percent': '20%', '--opacity': 1 }, { '--percent': '100%', '--opacity': 0, ease: 'none', scrollTrigger: { trigger: lit, start: 'top center', end: 'bottom center', scrub: true } });
  }, []);
  return <PentaPage motion={motion} className="cv-page">
    <section className="mx-hero cv-hero">
      <Topbar/>
      <div className="cv-wall" aria-hidden="true"><div className="cv-wall-inner">{wall.map(src => <div key={src} className="cv-tile"><img src={src} alt="" loading="eager"/></div>)}</div></div>
      <div className="mx-hero-copy mx-wrap cv-copy"><h1>Tanıtım Filmleriyle <br/>Hikâyenizi Yaşatın</h1><p className="mx-lead">Markanızı akılda kalıcı kılan profesyonel video prodüksiyonu.</p><Crumb label="Kreatif Prodüksiyon" href="/hizmetler/creative"/></div>
    </section>
    <section className="cv-slogan-section"><FillSlogan>Tanıtım filmlerimiz ve video içeriklerimizle markanızın kimliğini ve değerlerini yansıtıyor, izleyicinin aklında kalan bir görsel dil kuruyoruz.</FillSlogan></section>
    <BoxSection heading={<h2 className="mx-h2 center">Kreatif Prodüksiyon<br/>Hizmetlerimiz</h2>} items={services}
      intro="Fikirden teslime kadar tüm prodüksiyonu kendi ekibimizle yürütür, her videoyu yayınlanacağı yere göre tasarlarız."/>
    <section className="cv-lit">
      <LoopBackdrop/>
      <FillSlogan>Markanızın hikâyesini anlatmanın en etkili yollarından biri, görüntünün ve sesin gücünü birlikte kullanmaktır.</FillSlogan>
    </section>
    <CriteriaSection heading={<Heading muted="Anahtar Teslim" strong="Çözümler" mutedFirst/>} items={solutions} images={CREATIVE.solutions}
      intro="DDO olarak prodüksiyonun her aşamasını tek ekipten yürütür, açık iletişim ve net bir takvimle ilerleriz."/>
    <Approaches strong="Proje" muted="Süreçlerimiz" items={approaches} image={i => CREATIVE.process[i]}/>
    <section className="mx-section cv-works">
      <div className="mx-wrap narrow">
        <div className="mx-intro mx-reveal"><h2 className="mx-h2 center cv-works-title"><span className="mx-muted">Bazı</span> <span className="mx-strong">Çalışmalarımız</span></h2><p>Kreatif prodüksiyon referanslarımızdan ve kendi görsel etütlerimizden bir seçki. Etütlerde örnek olarak üretilmiş görüntüler kullanılır.</p></div>
        <div className="cv-work-grid">{works.map(w => <a key={w.href} className="cv-work mx-reveal" href={w.href}>
          <div className="cv-work-image"><img src={w.image} alt="" loading="lazy"/></div>
          <div className="cv-work-meta"><span>{w.tag}</span><span>{w.kind}</span></div><h3>{w.title}</h3>
        </a>)}</div>
      </div>
    </section>
    <Closing quote="İyi bir film, izleyiciye ne düşüneceğini değil, neye bakacağını söyler." back="Kadrajdaki her öğe, anlatmak istediğimiz tek cümleye hizmet eder." cta={{ href: '/iletisim?hizmet=creative', label: 'Projenizi başlatın' }}/>
  </PentaPage>;
}
