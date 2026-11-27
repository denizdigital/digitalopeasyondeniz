import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollRoute, type RouteChapter } from '../components/ScrollRoute';
import { BRAND_APPLICATIONS, BRAND_STUDIO } from '../corporate/assets';
import { Approaches, Closing, FillSlogan, Glyph, Heading, PentaPage, Topbar, type ApproachItem, type MotionContext } from './kit';
import './pages.css';

// Brand identity: DDO's own D-entry scene opens the page (as the design brief asks), then the reference-matched sections.
const rows = [
  ['Logo Tasarımı', 'Markanızın karakterini tek bir işarette toplarız. Logoyu küçük ekranda, tek renk baskıda ve hareketli kullanımlarda test ederek son hâline getiririz.', '/brand/ddo-original.jpg'],
  ['Kurumsal Doküman Tasarımı', 'Kartvizit, antetli kâğıt, zarf, sunum ve teklif şablonlarını aynı ölçü sistemine bağlarız. Baskı provasıyla kâğıt ve renk seçimini birlikte yaparız.', '/brand/identity-studio.webp'],
  ['Sosyal Medya Tasarımı', 'Gönderi, hikâye ve kapak şablonlarını markanızın renk ve tipografisiyle hazırlarız; ekibiniz yeni içerikleri aynı düzende üretebilir.', '/services/social/why-content.webp'],
  ['Ambalaj ve Basılı Uygulamalar', 'Ambalaj, etiket, çanta ve mağaza içi uygulamalarda kimliğin her yüzeyde aynı ağırlıkla okunmasını sağlarız.', '/brand/identity-table.webp'],
] as const;

const tabs = [
  ['Firmanızı Keşfetmek', 'Kurumsal kimlik, markanızın DNA’sıdır. Bu yüzden süreç sizinle yapılan bir keşif görüşmesiyle başlar. Markanızın neye inandığını, kime seslendiğini ve rakiplerinden nerede ayrıldığını birlikte yazarız.', 'search'],
  ['Özgünlük ve Yenilik', 'Her çizgi ve renk seçimi markanızın hikâyesinden çıkar. Sektörün alışılmış görüntüsünü tekrar etmek yerine, sizi tanınır kılacak tek bir fikir ararız.', 'spark'],
  ['Sürdürülebilir Tasarım', 'Kimliği yıllarca kullanılabilecek bir sisteme dönüştürürüz. Kılavuz, şablon ve dosya düzeni sayesinde yeni uygulamalar markanın sesini bozmaz.', 'layers'],
] as const;

const approaches: readonly ApproachItem[] = [
  ['', 'Detaylı Marka Analizi', 'Pazarınızı, rakiplerinizi ve müşterinizin markanızı nasıl gördüğünü inceleyerek başlarız.', 'search', 'violet'],
  ['', 'Özelleştirilmiş Marka Kılavuzu', 'Logo kullanımı, renk, tipografi ve örnek uygulamaları içeren bir kılavuz teslim ederiz.', 'doc', 'deep'],
  ['', 'Kapsamlı Uygulama Yönergeleri', 'Baskıdan dijitale kadar her yüzey için ölçü ve dosya düzenini belirleriz.', 'layers', 'gold'],
  ['', 'Erişilebilir Kimlik', 'Renk kontrastını ve okunabilirliği küçük boyutlarda ve farklı ekranlarda test ederiz.', 'check', 'sky'],
  ['', 'Baskı Provası', 'Kâğıt, renk ve baskı tekniğini gerçek provalar üzerinden birlikte seçeriz.', 'palette', 'teal'],
] as const;

const mosaic = BRAND_APPLICATIONS;

// Hero route through the studio: wide room → the desk → paper and cards → the computer → box and phone.
const route: RouteChapter[] = [
  { title: 'Kimlik bir stüdyoda başlar', text: 'Logo, renk ve tipografi; masada gerçek yüzeylerde denenir.', focus: [50, 50, 1], mobileFocus: [50, 50, 1] },
  { title: 'Masaya yaklaşın', text: 'Her uygulama aynı ölçü sistemine bağlıdır.', focus: [46, 48, 1.32], mobileFocus: [44, 50, 1.1] },
  { title: 'Kâğıt ve kartvizit', text: 'Lif, kenar kalınlığı ve baskı; kimliğin elde tutulan hâli.', focus: [18, 62, 2.1], mobileFocus: [22, 62, 1.6] },
  { title: 'Ekranda aynı ses', text: 'Web ve sunum dosyaları kâğıttaki düzeni sürdürür.', focus: [80, 32, 2.1], mobileFocus: [78, 34, 1.7] },
  { title: 'Kutu ve telefon', text: 'Ambalajdan sosyal medyaya, kimlik her yüzeyde tanınır.', focus: [70, 78, 2.1], mobileFocus: [70, 76, 1.7] },
];

// A turquoise double helix drawn on canvas; it turns while hovered or focused and rests otherwise.
function Helix() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext('2d')!;
    const host = el.parentElement!;
    let phase = 0, raf = 0, active = false, last = 0;
    const draw = () => {
      const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(devicePixelRatio, 2);
      if (el.width !== w * dpr) { el.width = w * dpr; el.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      // Horizontal strand pair across the lower half of the card.
      const amp = h * .22, cy = h * .58, steps = 34;
      for (let i = 0; i < steps; i++) {
        const x = w * .04 + (w * .92) * i / (steps - 1), a = phase + i * .36;
        const y1 = cy + Math.sin(a) * amp, y2 = cy + Math.sin(a + Math.PI) * amp, depth = (Math.cos(a) + 1) / 2;
        ctx.strokeStyle = `rgba(82,197,190,${.08 + .18 * depth})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
        for (const [y, d] of [[y1, depth], [y2, 1 - depth]] as const) {
          ctx.fillStyle = `rgba(${d > .5 ? '203,234,230' : '31,165,160'},${.25 + .6 * d})`;
          ctx.beginPath(); ctx.arc(x, y, 1.5 + 2.5 * d, 0, Math.PI * 2); ctx.fill();
        }
      }
    };
    const tick = (now: number) => { phase += Math.min(.05, (now - last) / 1000) * 1.6; last = now; draw(); if (active) raf = requestAnimationFrame(tick); };
    const start = () => { if (active || matchMedia('(prefers-reduced-motion: reduce)').matches) return; active = true; last = performance.now(); raf = requestAnimationFrame(tick); };
    const stop = () => { active = false; cancelAnimationFrame(raf); };
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') stop(); };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(el);
    host.addEventListener('pointerenter', start); host.addEventListener('pointerleave', leave);
    host.addEventListener('focusin', start); host.addEventListener('focusout', stop);
    // Touch screens have no hover: the helix turns while the card is on screen.
    const touch = matchMedia('(hover: none)').matches;
    const io = new IntersectionObserver(([e]) => { if (touch) { if (e.isIntersecting) start(); else stop(); } });
    io.observe(host);
    return () => { stop(); ro.disconnect(); io.disconnect(); host.removeEventListener('pointerenter', start); host.removeEventListener('pointerleave', leave); host.removeEventListener('focusin', start); host.removeEventListener('focusout', stop); };
  }, []);
  return <canvas ref={canvas} className="br-helix" aria-hidden="true"/>;
}

function DnaBoxes() {
  const [tab, setTab] = useState(0);
  return <section className="mx-section br-two">
    <div className="mx-wrap narrow br-two-inner">
      <article className="br-box dna mx-reveal">
        <Helix/>
        <Heading strong="Tasarımın Ötesinde" muted="Markanızın DNA’sı"/>
        <div className="br-tabs" role="tablist">{tabs.map(([name, , icon], i) => <button key={name} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} onMouseEnter={() => setTab(i)}>
          <span className="mx-icon"><Glyph name={icon}/></span>{name}</button>)}</div>
        <div className="br-tab-copy" role="tabpanel"><h3>{tabs[tab][0]}</h3><p>{tabs[tab][1]}</p></div>
      </article>
      <article className="br-box importance mx-reveal" tabIndex={0}>
        <Heading strong="Kurumsal Kimlik" muted="Tasarımının Önemi"/>
        <p>Güçlü bir kurumsal kimlik, markanızı ilk bakışta tanınır kılar. Müşterileriniz kartvizitte, web sitesinde ve ambalajda aynı markayla karşılaştığında güven duyar.</p>
        <p>Tutarlı bir kimlik ekibinizin işini de kolaylaştırır: her yeni sunum, gönderi veya tabela sıfırdan düşünülmez, hazır bir sistemin parçası olur.</p>
      </article>
    </div>
  </section>;
}

export function BrandPage() {
  const motion = useCallback((page: HTMLElement, { mobile }: MotionContext) => {
    // Zigzag rows: each image drifts slightly against its text.
    page.querySelectorAll<HTMLElement>('.br-row img').forEach(img => gsap.fromTo(img, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));
    // References: the field pins and the mosaic travels left while each picture settles from a zoomed offset.
    const field = page.querySelector<HTMLElement>('.br-success')!;
    const track = field.querySelector<HTMLElement>('.br-mosaic')!;
    // A narrow frame shows less of the strip at once, so phones pin for a full screen and start the strip nearer the edge.
    gsap.timeline({ scrollTrigger: { trigger: field, start: 'bottom bottom', end: mobile ? 'bottom top' : 'bottom center', scrub: mobile ? .7 : 1.5, pin: true, invalidateOnRefresh: true } })
      .fromTo(track, { x: () => field.clientWidth * (mobile ? .5 : .36) }, { x: () => -(track.scrollWidth - field.clientWidth * (mobile ? .92 : .55)), duration: 12, ease: 'none' }, 0)
      .fromTo(track.querySelectorAll('img'), { x: mobile ? 24 : 50, y: mobile ? 24 : 50, scale: 1.5 }, { x: 0, y: 0, scale: 1, duration: 12, ease: 'none' }, 0)
      .to({}, { duration: 2 });
  }, []);
  return <PentaPage motion={motion} className="br-page">
    <ScrollRoute id="kimlik-studyosu" className="br-route" label="Kurumsal kimlik stüdyosu" chapters={route} video={BRAND_STUDIO.video} layers={BRAND_STUDIO.layers}
      heading={<div className="br-route-head"><small>DDO · Kimlik stüdyosu</small><h1>Marka &amp; Kurumsal Kimlik</h1></div>}><Topbar/></ScrollRoute>
      <section className="br-slogan"><FillSlogan>Güçlü ve tutarlı bir kurumsal kimlikle markanızın prestijini artırın, müşterilerinizde kalıcı bir izlenim bırakın.</FillSlogan></section>
      <section className="mx-section br-rows">
        <div className="mx-wrap narrow">{rows.map(([title, text, image], i) => <article key={title} className="br-row mx-reveal">
          <div className="br-row-image"><img src={image} alt="" loading="lazy"/></div>
          <div className="br-row-copy"><span className="br-row-no">0{i + 1}</span><h2 className="mx-h2 left"><span className="mx-strong">{title}</span></h2><p>{text}</p></div>
        </article>)}</div>
      </section>
      <DnaBoxes/>
      <Approaches strong="Kurumsal Kimlikte" muted="DDO Farkı" items={approaches}/>
      <section className="br-success">
        <div className="br-success-copy mx-wrap"><h2 className="mx-h2 left"><span className="mx-strong">Uygulamadan</span><br/><span className="mx-strong">Seçtiklerimiz</span></h2><p><span className="mx-muted">Kartvizitten ambalaja</span><br/>kimliğin uygulandığı yüzeylerden örnekler. Görseller örnek uygulamadır.</p><a className="mx-button ghost" href="/iletisim?hizmet=brand">Kimliğinizi konuşalım<Glyph name="arrow"/></a></div>
        <div className="br-mosaic" aria-hidden="true">{mosaic.map((src, i) => <div key={src} className={'br-tile t' + (i % 6)}><img src={src} alt="" loading="lazy"/></div>)}</div>
      </section>
      <Closing quote="Bir imza, dokunduğunuz her yüzeyde." back="Logo bir başlangıçtır; kimliği taşıyan, onun nasıl kullanıldığıdır." cta={{ href: '/iletisim?hizmet=brand', label: 'Projenizi başlatın' }}/>
    </PentaPage>;
}
