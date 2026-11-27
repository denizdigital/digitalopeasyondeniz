import { useCallback, useEffect, useRef, useState } from 'react';
import { useCarousel } from '../components/useCarousel';
import gsap from 'gsap';
import { Closing, Crumb, FaqSection, FeaturedRefs, Glyph, Heading, Intro, PentaPage, ToolsSection, Topbar, type MotionContext } from './kit';
import { SOFTWARE } from '../corporate/assets';
import { mountLaptop } from '../three/LaptopScene';
import './pages.css';

// Web software and UI/UX: the Web Yazılım reference page, with the UI/UX sections the design brief asks for.
const lineSteps = [
  ['Markanızı Benimsemek', 'İşe markanızı ve müşterilerinizi anlamakla başlarız. Ziyaretçinin sitede tamamlaması gereken işi ve onu durduran soruları birlikte çıkarırız.', 'users'],
  ['Ayrıntılı Tasarım Formu', 'The Operator yaklaşımıyla hazırladığımız tasarım formuyla beğeni kriterlerinizi, örnek siteleri ve kaçınmak istediklerinizi netleştiririz.', 'doc'],
  ['Kusursuz Deneyim Tasarlamak', 'Rakip siteleri ve kullanıcı akışlarını inceler, ziyaretçiyi en kısa yoldan sonuca götüren ekran düzenini kurarız.', 'layers'],
  ['Vizyonunuzu Hayata Geçirmek', 'Detaylarına özen gösterdiğimiz, telefonda ve masaüstünde aynı güçle çalışan arayüz tasarımları hazırlarız.', 'palette'],
  ['Temiz Kodla Canlandırmak', 'Her tasarım öğesini erişilebilir, hızlı ve bakımı kolay bir kodla geliştirir, yayından önce gerçek cihazlarda test ederiz.', 'code'],
] as const;

const services = [
  ['Kurumsal Web Siteleri', 'Markanızı anlatan, içeriğini kolayca güncelleyebileceğiniz hızlı ve erişilebilir siteler geliştiririz.', 'globe'],
  ['Startup’lar İçin Ürün', 'Fikrinizi hızla test edebileceğiniz ilk sürümü tasarlar, kullanıcı geri bildirimiyle birlikte büyütürüz.', 'spark'],
  ['SaaS Platformları', 'Abonelik, kullanıcı yönetimi ve raporlama içeren web uygulamalarını ölçeklenebilir bir mimariyle kurarız.', 'layers'],
  ['E-Ticaret Çözümleri', 'Ürün, ödeme ve kargo akışlarını işletmenizin ihtiyacına göre uyarlarız.', 'cart'],
  ['Yönetim Panelleri', 'Ekibinizin günlük işlerini kolaylaştıran iç araçlar ve yönetim ekranları geliştiririz.', 'manager'],
  ['API Entegrasyonları', 'CRM, ERP, ödeme ve kargo sistemlerini sitenizle güvenli biçimde konuştururuz.', 'link'],
  ['Özel Web Tasarımı', 'Hazır şablon yerine markanıza özel bir arayüz dili ve bileşen kütüphanesi tasarlarız.', 'palette'],
  ['Performans ve Bakım', 'Yayından sonra hız, güvenlik ve güncellemeleri düzenli olarak takip ederiz.', 'speed'],
] as const;

const technologies = [
  ['React', 'Etkileşimli arayüzleri bileşen tabanlı ve test edilebilir bir yapıda geliştiririz.', 'code'],
  ['TypeScript', 'Büyüyen projelerde hataları yayından önce yakalayan tip güvenliği kullanırız.', 'doc'],
  ['Node.js', 'API ve sunucu tarafı işlemleri için hızlı ve ölçeklenebilir servisler yazarız.', 'layers'],
  ['Next.js ve Vite', 'Arama motoru dostu, hızlı açılan sayfalar için modern derleme araçlarını kullanırız.', 'speed'],
  ['Three.js', 'Ürün sunumları ve deneyim sayfaları için tarayıcıda çalışan 3D sahneler kurarız.', 'spark'],
  ['PostgreSQL', 'Verinizi ilişkisel, yedekli ve sorgulanabilir bir yapıda saklarız.', 'manager'],
  ['Figma', 'Tasarım ve geliştirme ekipleri aynı bileşen kütüphanesi üzerinden çalışır.', 'palette'],
] as const;

// Web Yazılımda DDO Farkı: four stages, each with its own picture (temporary stills until software-difference-4 arrives).
const difference = [
  ['Akışı önce kâğıtta kuruyoruz', 'Bir ekran çizmeden önce ziyaretçinin tamamlaması gereken işi, karar anlarını ve takıldığı soruları bir akış haritasında topluyoruz.', SOFTWARE.difference[0]],
  ['Arayüzü telefonda test ediyoruz', 'Tasarımları önce telefonda, gerçek parmak hareketleriyle deniyoruz. Okunabilirlik, dokunma alanları ve hata durumları prototipte netleşiyor.', SOFTWARE.difference[1]],
  ['Temiz ve erişilebilir kod yazıyoruz', 'Onaylanan arayüzü yeniden kullanılabilir bileşenlere dönüştürüyor; klavye erişimi, kontrast ve sayfa hızını yayından önce kontrol ediyoruz.', SOFTWARE.difference[2]],
  ['Yayından sonra da izliyoruz', 'Yayın günü bitiş değil. Hız, hata kayıtları ve kullanıcı davranışını izler, kaynak dosyaları ve dokümantasyonu sizinle paylaşırız.', SOFTWARE.difference[3]],
] as const;

// Six steps, each tied to its own picture (SOFTWARE.process, request software-process-6).
const process = [
  ['Proje Planlama', 'Hedefleri, sayfa listesini, içerik sorumlularını ve takvimi birlikte belirleriz.'],
  ['Sanat Yönetimi', 'Görsel dili, tipografiyi, renkleri ve tekrar kullanılacak bileşenleri tanımlarız.'],
  ['UI ve UX Geliştirme', 'Kullanıcı akışlarını çizer, telefonda ve masaüstünde prototiple deneriz.'],
  ['Front-End', 'Onaylanan tasarımı hızlı, erişilebilir ve bakımı kolay bir arayüze dönüştürürüz.'],
  ['Back-End', 'Veri modelini, yönetim panelini ve gerekli entegrasyonları güvenli biçimde kurarız.'],
  ['İçerik ve Yayın', 'İçerikleri yerleştirir, cihazlarda test eder ve siteyi yayına alırız.'],
] as const;

// Security notes designed as printed working documents: paper, a toned header, a short checklist. They describe how we
// work; they are not certificates, so there is no seal, accreditation mark or signature.
const security = [
  ['Yazılım Kalitesi', 'Kod incelemesi, otomatik testler ve sürüm kontrolüyle her değişikliği izlenebilir kılarız.', 'code', 'teal', ['Kod incelemesi', 'Otomatik testler', 'Sürüm geçmişi']],
  ['Veri Koruması', 'Şifreli bağlantı, yetki yönetimi ve yalnızca gerekli verinin toplandığı formlarla kişisel verileri koruruz; KVKK yükümlülüklerini sizinle birlikte planlarız.', 'shield', 'violet', ['HTTPS bağlantı', 'Rol bazlı yetki', 'Asgari veri']],
  ['Süreklilik ve Destek', 'Düzenli yedekleme, güncelleme takvimi ve yayından sonra da ulaşabileceğiniz açık bir destek süreci sunarız.', 'users', 'gold', ['Düzenli yedek', 'Güncelleme takvimi', 'Destek kaydı']],
] as const;

const faq = [
  ['Web yazılım projesi ne kadar sürer?', 'Kurumsal siteler genellikle altı ila on hafta sürer. Uygulama ve panel projelerinde süreyi keşif aşamasından sonra iş kalemleriyle birlikte paylaşıyoruz.'],
  ['Siteyi kendim güncelleyebilir miyim?', 'Evet. İçerikleri ekibinizin kolayca güncelleyebileceği bir yönetim paneli kuruyor ve kısa bir eğitim veriyoruz.'],
  ['Kaynak kodlar kime ait olur?', 'Proje tamamlandığında kaynak kodlar ve tasarım dosyaları size teslim edilir.'],
] as const;

// Hero laptop (three/LaptopScene): closed on arrival, the lid opens on its hinge (replayed on every visit), then the
// display scrolls down a real page capture of a DDO reference and moves on to the next one. Reduced motion and
// browsers without WebGL get the same laptop as a still photo of one page.
function LaptopHero() {
  const host = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false), [site, setSite] = useState(0);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scene: ReturnType<typeof mountLaptop> | null = null;
    try { scene = mountLaptop(el, () => setFallback(true), { sites: SOFTWARE.heroSites, still, mobile: innerWidth < 768, onSite: setSite }); }
    catch { setFallback(true); return; }
    const state = { open: still ? 1 : 0 };
    scene.setOpen(state.open);
    const intro = still ? null : gsap.to(state, { open: 1, duration: 2.1, delay: .5, ease: 'power2.inOut', onUpdate: () => scene!.setOpen(state.open) });
    return () => { intro?.kill(); scene?.dispose(); };
  }, []);
  const current = SOFTWARE.heroSites[site % SOFTWARE.heroSites.length];
  return <figure className="sw-laptop-figure">
    {fallback ? <div className="sw-laptop"><div className="sw-screen"><img src={SOFTWARE.heroSites[0].src} alt=""/></div></div>
      : <div className="sw-laptop3d" ref={host} aria-hidden="true"/>}
    <figcaption>Ekranda: {current.label} — DDO web sitesi referansı</figcaption>
  </figure>;
}

// Desktop: six step tabs over the picture of the active step. Phones: the steps become a swipe track (useCarousel)
// and the card in view is the active step, so swiping, the arrows and the background always agree.
function StepCarousel() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLOListElement>(null);
  const carousel = useCarousel(track);
  const [swipe, setSwipe] = useState(() => matchMedia('(max-width: 767px)').matches);
  useEffect(() => { const q = matchMedia('(max-width: 767px)'); const on = () => setSwipe(q.matches); q.addEventListener('change', on); return () => q.removeEventListener('change', on); }, []);
  useEffect(() => { if (swipe) setActive(carousel.index); }, [swipe, carousel.index]);
  const go = (i: number) => { const next = Math.max(0, Math.min(process.length - 1, i)); setActive(next); if (swipe) carousel.goTo(next); };
  return <section className="sw-process" aria-roledescription="carousel" aria-label="Proje süreci, altı adım">
    <div className="sw-process-bg" aria-hidden="true">{SOFTWARE.process.map((src, i) => <img key={src} src={src} alt="" data-active={active === i} loading={i ? 'lazy' : undefined} decoding="async"/>)}</div>
    <div className="mx-wrap sw-process-inner">
      <h2 className="sw-process-title"><span className="mx-muted">Proje</span> <span className="mx-strong">Sürecimiz</span></h2>
      <ol className="sw-process-steps" ref={track} {...(swipe ? carousel.handlers : {})}>{process.map(([name, text], i) => <li key={name}>
        <button aria-current={active === i ? 'step' : undefined} onClick={() => go(i)}><span>0{i + 1}</span>{name}<small>{text}</small></button></li>)}</ol>
      <div className="sw-process-copy" aria-live="polite"><h3 className="mx-h2 center"><span className="mx-strong">{process[active][0]}</span></h3><p>{process[active][1]}</p></div>
      <div className="sw-process-nav">
        <span className="carousel-count">{active + 1} / {process.length}</span>
        <button className="mx-nav prev" aria-label="Önceki adım" disabled={active === 0} onClick={() => go(active - 1)}><Glyph name="arrow"/></button>
        <button className="mx-nav next" aria-label="Sonraki adım" disabled={active === process.length - 1} onClick={() => go(active + 1)}><Glyph name="arrow"/></button>
      </div>
    </div>
  </section>;
}

export function SoftwarePage() {
  const motion = useCallback((page: HTMLElement, { mobile }: MotionContext) => {
    // Prolog: the heading fades, the laptop rises and widens, the slogan rises in and fills.
    const prolog = page.querySelector<HTMLElement>('.sw-prolog')!;
    // Phones use the same chapters with shorter pins: each scene costs about one to three thumb flicks.
    gsap.timeline({ scrollTrigger: { trigger: prolog, start: 'bottom bottom', end: mobile ? 'bottom+=110% bottom' : 'bottom+=150% bottom', scrub: mobile ? .6 : true, pin: true } })
      .to(prolog.querySelector('.mx-hero-copy'), { opacity: 0, yPercent: -50, duration: .25, ease: 'none' }, 0)
      .to(prolog.querySelector('.sw-laptop-wrap'), { maxWidth: '95%', yPercent: -50, duration: .5, ease: 'none' }, 0)
      .fromTo(prolog.querySelector('.sw-prolog-slogan'), { yPercent: 0, y: 0 }, { yPercent: -100, y: () => mobile ? -innerHeight * .14 : 0, duration: .5, ease: 'none' }, .2)
      .to(prolog.querySelector('.sw-laptop-wrap'), { opacity: .2, duration: .3, ease: 'none' }, .3)
      .fromTo(prolog.querySelector('.sw-prolog-slogan .mx-fill'), { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: .4, ease: 'none' }, .3);
    // Glowing line: the stroke grows with a spark at its tip while the steps open and the row slides left.
    const line = page.querySelector<HTMLElement>('.sw-line')!;
    const items = Array.from(line.querySelectorAll<HTMLElement>('.sw-line-item'));
    const tl = gsap.timeline({ scrollTrigger: { trigger: line, start: 'top top', end: mobile ? 'top+=300% top' : 'top+=400% top', scrub: mobile ? .7 : 1.25, pin: true, invalidateOnRefresh: true } })
      .fromTo(line.querySelector('.sw-line-stroke'), { width: '18%' }, { width: '100%', duration: 1, ease: 'power1.inOut' }, 0)
      .fromTo(line.querySelector('.sw-line-glow'), { left: '18%' }, { left: '100%', duration: 1, ease: 'power1.inOut' }, 0)
      .to(line.querySelector('.sw-line-track'), { x: () => -(line.querySelector<HTMLElement>('.sw-line-track')!.scrollWidth - line.clientWidth + (mobile ? 48 : 120)), duration: .8, ease: 'power1.inOut' }, .2);
    items.forEach((item, i) => tl.fromTo(item, { '--position': '100%' }, { '--position': '0%', duration: .3, ease: 'none' }, i * .17));
    // Services: the wide strip pins and travels left, fading the boxes in as they arrive.
    const strip = page.querySelector<HTMLElement>('.sw-services')!;
    const track = strip.querySelector<HTMLElement>('.sw-services-track')!;
    gsap.timeline({ scrollTrigger: { trigger: strip, start: 'bottom bottom', end: mobile ? 'bottom+=170% bottom' : 'bottom+=200% bottom', scrub: mobile ? .7 : 1.25, pin: true, invalidateOnRefresh: true } })
      .to(track, { x: () => -(track.scrollWidth - strip.clientWidth), duration: .5, ease: 'power1.inOut' }, .04)
      // Boxes start legible (not black) and are fully lit before they reach the middle, then stay readable to the end.
      .fromTo(track.querySelectorAll('.sw-service'), { opacity: .45 }, { opacity: 1, stagger: .03, duration: .12, ease: 'none' }, 0)
      .to({}, { duration: .08 });
    // DDO difference: the section holds while each stage arrives with its picture, stays in focus long enough to read,
    // then dissolves into the next. Scrolling back plays the same steps in reverse.
    const diff = page.querySelector<HTMLElement>('.sw-diff')!;
    const stages = Array.from(diff.querySelectorAll<HTMLElement>('.sw-diff-stage'));
    const dt = gsap.timeline({ scrollTrigger: { trigger: diff, start: 'top top', end: () => '+=' + innerHeight * stages.length * (mobile ? .8 : 1), scrub: mobile ? .6 : 1, pin: true, invalidateOnRefresh: true } });
    stages.forEach((stage, i) => {
      const at = i * 1.6, photo = stage.querySelector('.sw-diff-photo'), copy = stage.querySelector('.sw-diff-copy');
      dt.fromTo(photo, { clipPath: 'inset(18% 12% 18% 12% round 28px)', scale: 1.18, opacity: i ? 0 : 1 }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', scale: 1, opacity: 1, duration: .55, ease: 'power2.out' }, at)
        .fromTo(copy, { opacity: 0, y: 50, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .45, ease: 'power2.out' }, at + .15)
        .fromTo(diff.querySelectorAll('.sw-diff-dots i')[i], { scaleX: 1, opacity: .3 }, { scaleX: 3, opacity: 1, duration: .3 }, at);
      if (i < stages.length - 1) dt.to(copy, { opacity: 0, y: -40, filter: 'blur(8px)', duration: .4, ease: 'power2.in' }, at + 1.2)
        .to(photo, { opacity: 0, scale: .94, duration: .45, ease: 'power2.in' }, at + 1.2)
        .to(diff.querySelectorAll('.sw-diff-dots i')[i], { scaleX: 1, opacity: .3, duration: .3 }, at + 1.3);
    });
    dt.to({}, { duration: .4 });
    // Security: the three columns rise into their staggered places.
    gsap.from(page.querySelectorAll('.sw-secure-item'), { yPercent: mobile ? 25 : 60, stagger: .1, ease: 'none', scrollTrigger: { trigger: page.querySelector('.sw-secure'), start: 'top 75%', end: mobile ? 'bottom bottom' : 'center center', scrub: mobile ? .6 : 1.25 } });
  }, []);

  return <PentaPage motion={motion} className="sw-page">
    <section className="mx-hero sw-prolog">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <div className="mx-hero-copy mx-wrap"><h1>Web Yazılım ve <br/>Arayüz Tasarımı</h1><p className="mx-lead">Ziyaretçinin bir sonraki adımını tasarlıyoruz.</p><Crumb label="UI/UX ve Yazılım" href="/hizmetler/software"/></div>
      <div className="sw-laptop-wrap"><LaptopHero/></div>
      <div className="sw-prolog-slogan mx-slogan mx-wrap" data-own-fill><p><span className="mx-fill">Baştan sona size özel bir web sitesi, işinizi kolaylaştıran entegre sistemler ya da bir girişim fikri. Hayal ettiğiniz ürünü birlikte tasarlayıp geliştiriyoruz.</span></p></div>
    </section>

    <section className="sw-line">
      <div className="mx-wrap sw-line-head"><Heading strong="Neden" muted="Farklı Çalışıyoruz?" align="left"/></div>
      <div className="sw-line-rail" aria-hidden="true"><i className="sw-line-stroke"/><i className="sw-line-glow"/></div>
      <div className="sw-line-track">{lineSteps.map(([title, text, icon]) => <article key={title} className="sw-line-item">
        <div className="sw-line-title"><span className="mx-icon"><Glyph name={icon}/></span><h3>{title}</h3></div><p>{text}</p>
      </article>)}</div>
    </section>

    <section className="sw-services">
      <div className="sw-services-track">
        <h2 className="sw-services-word" aria-label="Hizmetlerimiz">Hizmetlerimiz</h2>
        {services.map(([title, text, icon]) => <article key={title} className="sw-service"><span className="mx-icon"><Glyph name={icon}/></span><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>

    <ToolsSection heading={<Heading muted="Kullandığımız" strong="Teknolojiler" mutedFirst/>} items={technologies} start={3}
      intro="Projeye uygun teknolojiyi seçer, hepsini aynı kalite ölçütleriyle kullanırız."/>

    <section className="sw-diff" aria-labelledby="sw-diff-title">
      <div className="mx-wrap sw-diff-inner">
        <h2 id="sw-diff-title" className="mx-h2 left sw-diff-title"><span className="mx-strong">Web Yazılımda</span> <span className="mx-muted">DDO Farkı</span></h2>
        <div className="sw-diff-dots" aria-hidden="true">{difference.map((_, i) => <i key={i}/>)}</div>
        <ol className="sw-diff-stages">{difference.map(([title, text, image], i) => <li key={title} className="sw-diff-stage">
          <figure className="sw-diff-photo"><img src={image} alt="" loading="lazy"/></figure>
          <div className="sw-diff-copy"><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>
        </li>)}</ol>
      </div>
    </section>

    <StepCarousel/>

    <section className="mx-section sw-secure">
      <div className="mx-wrap narrow">
        <Intro heading={<Heading strong="Güvenliği" muted="Her Şeyin Üstünde Tutuyoruz"/>}>Kullanıcı verilerinizi korumak ve sitenizin kesintisiz çalışmasını sağlamak, geliştirdiğimiz her projenin temel koşuludur.</Intro>
        <div className="sw-secure-grid">{security.map(([title, text, icon, tone, checks], i) => <article key={title} className={'sw-secure-item sw-doc ' + tone}>
          <header><span className="sw-doc-kind">Çalışma notu</span><span className="sw-doc-no">DDO · G-0{i + 1}</span></header>
          <div className="sw-doc-title"><span className="sw-doc-icon"><Glyph name={icon}/></span><h3>{title}</h3></div>
          <p>{text}</p>
          <ul className="sw-doc-checks">{checks.map(c => <li key={c}>{c}</li>)}</ul>
          <footer><span>Kapsam: tüm web projeleri</span><span>Gözden geçirme: her yayın öncesi</span></footer>
        </article>)}</div>
      </div>
    </section>

    <FeaturedRefs/>
    <Closing quote="İyi bir arayüz, kendini anlatmak zorunda kalmaz." back="Ziyaretçi ne yapacağını düşünmeden bildiğinde, tasarım işini yapmış demektir." cta={{ href: '/iletisim?hizmet=software', label: 'Projenizi başlatın' }}/>
    <FaqSection heading={<h2 className="mx-h2 center"><span className="mx-strong">Web Yazılım</span> <span className="mx-muted">Hakkında Sık Sorulanlar</span></h2>} items={faq}/>
  </PentaPage>;
}
