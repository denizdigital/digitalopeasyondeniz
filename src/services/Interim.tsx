import { useCallback } from 'react';
import gsap from 'gsap';
import { SERVICES, servicePath } from '../config/experience';
import { services as serviceContent } from '../corporate/content';
import { ServiceWorkbench } from '../corporate/ServiceWorkbench';
import { ContactForm } from '../corporate/ContactForm';
import { BUSINESS, phoneHref } from '../corporate/business';
import { ChannelLinks } from '../components/ChannelLinks';
import { INTERIM } from '../corporate/assets';
import { Glyph, SERVICE_GLYPH } from '../components/Glyph';
import { Closing, CriteriaSection, FillSlogan, Heading, HeroCopy, PentaPage, Topbar, type MotionContext } from './kit';
import { TEAM, initials } from '../corporate/team';
import './pages.css';

// Interim pages (AI Otomasyon, Drone, İletişim, Kurumsal) in the same shell, type and motion as the other service pages.
// They use only content already in the project; no team, office, client, award or figure is invented.
const heroMotion = (page: HTMLElement, { mobile }: MotionContext) => {
  const hero = page.querySelector<HTMLElement>('.it-hero')!;
  gsap.fromTo(hero.querySelector('.it-hero-photo img'), { scale: 1.12, yPercent: 0 }, { scale: 1, yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: mobile ? .5 : 1 } });
  gsap.to(hero.querySelector('.mx-hero-copy'), { opacity: 0, yPercent: -40, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: mobile ? 'top+=240 top' : 'top+=360 top', scrub: mobile ? .5 : 1 } });
};

function Hero({ title, lead, crumb, href, image }: { title: React.ReactNode; lead: string; crumb: string; href: string; image: string }) {
  return <section className="mx-hero it-hero">
    <figure className="it-hero-photo" aria-hidden="true"><img src={image} alt="" fetchPriority="high"/></figure>
    <Topbar/>
    <HeroCopy title={title} lead={lead} crumb={crumb} href={href}/>
  </section>;
}

export function InterimServicePage({ id }: { id: 'drone' | 'automation' }) {
  const service = serviceContent.find(s => s.id === id)!;
  const media = INTERIM[id];
  const motion = useCallback((page: HTMLElement, context: MotionContext) => heroMotion(page, context), []);
  const work = service.work.map(([title, text], i) => [title, text, ['target', 'layers', 'check'][i] ?? 'spark'] as const);
  return <PentaPage motion={motion} className="it-page">
    <Hero title={service.name} lead={service.intro} crumb={service.name} href={servicePath(id)} image={media.hero}/>
    <FillSlogan>{id === 'drone'
      ? 'Bir mekânın ölçeğini ve çevresiyle ilişkisini en açık anlatan bakış yukarıdan gelir. Çekimi, nerede yayınlanacağına göre planlıyoruz.'
      : 'Tekrarlanan işleri ekibinizin elinden alırken insan kararı gereken noktaları korunur bırakıyoruz. Otomasyon, sonucu görünür olduğunda işe yarar.'}</FillSlogan>
    <section className="mx-section it-bench"><div className="mx-wrap narrow"><ServiceWorkbench id={id}/></div></section>
    <CriteriaSection heading={<Heading muted={service.name} strong="Çalışma Adımlarımız" mutedFirst/>} items={work} images={media.steps}/>
    <Closing quote={id === 'drone' ? 'Yukarıdan bakmak, bütünü görmektir.' : 'İyi bir otomasyon, nerede duracağını bilir.'}
      back={id === 'drone' ? 'Her kare, yayınlanacağı yerin oranına ve süresine göre planlanır.' : 'Eksik veriyi kapatmaz, incelemeye gönderir; sonuç her zaman kayıtlıdır.'}
      cta={{ href: '/iletisim?hizmet=' + id, label: 'Projenizi başlatın' }}/>
  </PentaPage>;
}

// Kurumsal: a plain page without scroll animation. Company line, service area, contact details and the team grid.
export function AboutPage() {
  return <PentaPage className="it-page ab-page">
    <section className="ab-hero"><Topbar/><div className="mx-wrap narrow">
      <nav className="mx-crumb" aria-label="Sayfa yolu"><a href="/">Ana sayfa</a><span>/</span><span>Kurumsal</span></nav>
      <h1>Deniz Digital Operate</h1>
      <p className="ab-lead">Reklam, web yazılımı, kreatif prodüksiyon ve otomasyonu aynı müşteri yolculuğunun parçaları olarak tek ekipte planlıyoruz. {BUSINESS.area}</p>
    </div></section>
    <section className="mx-section ab-team" aria-labelledby="ab-team-title"><div className="mx-wrap narrow">
      <h2 id="ab-team-title" className="mx-h2 left"><span className="mx-strong">Ekip</span></h2>
      <p className="ab-note">Her uzmanlık alanının bir sorumlusu var. İsmi henüz eklenmemiş alanlar rol adıyla gösterilir.</p>
      <ul className="ab-grid">{TEAM.map(m => <li key={m.role} className="ab-card" data-open={!m.name}>
        <div className="ab-photo">{m.photo ? <img src={m.photo} alt={m.name ?? m.role} loading="lazy"/> : <span aria-hidden="true">{m.name ? initials(m.name) : '—'}</span>}</div>
        <h3>{m.name ?? 'İsim eklenecek'}</h3><p className="ab-role">{m.role}</p><p className="ab-areas">{m.areas.join(' · ')}</p>
      </li>)}</ul>
    </div></section>
    <section className="mx-section ab-contact" aria-labelledby="ab-contact-title"><div className="mx-wrap narrow ab-contact-grid">
      <div><h2 id="ab-contact-title" className="mx-h2 left"><span className="mx-strong">İletişim</span></h2>
        <ul className="ab-facts">
          <li><span>Hizmet bölgesi</span><span>{BUSINESS.area}</span></li>
          {BUSINESS.phone && <li><span>Telefon</span><a href={phoneHref(BUSINESS.phone)}>{BUSINESS.phone.display}</a></li>}
          {BUSINESS.email && <li><span>E-posta</span><a href={'mailto:' + BUSINESS.email}>{BUSINESS.email}</a></li>}
          <li><span>Proje talebi</span><a href="/iletisim#proje-formu">İletişim formu</a></li>
        </ul></div>
      <ChannelLinks className="ab-channels"/>
    </div></section>
    <section className="mx-section ab-services"><div className="mx-wrap narrow">
      <h2 className="mx-h2 left"><span className="mx-muted">Birlikte çalışan</span> <span className="mx-strong">dokuz hizmet</span></h2>
      <ul className="it-service-grid">{SERVICES.map(s => <li key={s.id}><a href={servicePath(s.id)}><span className="mx-icon"><Glyph name={SERVICE_GLYPH[s.id]}/></span><span>{s.name}</span><Glyph name="arrow"/></a></li>)}</ul>
    </div></section>
    <Closing quote="Dijitalin her parçası. Bir arada." back="Ayrı ekiplerin ayrı raporları yerine, tek bir operasyonun ortak takvimi." cta={{ href: '/iletisim', label: 'Projenizi konuşalım' }}/>
  </PentaPage>;
}

export function ContactPage() {
  const motion = useCallback((page: HTMLElement, context: MotionContext) => heroMotion(page, context), []);
  const analysis = new URLSearchParams(location.search).get('konu') === 'analiz';
  return <PentaPage motion={motion} className="it-page it-contact-page">
    <Hero title={analysis ? <>Kör noktayı <br/>birlikte bulalım.</> : <>Projenize <br/>başlayalım.</>}
      lead={analysis ? 'Sitenizi, reklam akışınızı veya satış sürecinizi kısaca anlatın; DDO ekibi inceleyip size dönüş yapar. Analiz otomatik yapılmaz.' : 'İşletmenizi ve önceliğinizi seçin. Ardından hangi sorunu çözmek istediğinizi anlatın.'}
      crumb="İletişim" href="/iletisim" image={INTERIM.contact.hero}/>
    <section className="mx-section it-contact"><div className="mx-wrap it-contact-grid">
      <aside className="it-contact-info" aria-labelledby="contact-channels">
        <h2 id="contact-channels">Bize ulaşın</h2>
        <p className="it-contact-lead">{BUSINESS.area} Proje talebinizi formdan iletin ya da kanallarımızdan birini seçin.</p>
        <ChannelLinks className="contact-channels"/>
        {(BUSINESS.phone || BUSINESS.email) && <ul>
          {BUSINESS.phone && <li><span>Telefon</span><a href={phoneHref(BUSINESS.phone)}>{BUSINESS.phone.display}</a></li>}
          {BUSINESS.email && <li><span>E-posta</span><a href={'mailto:' + BUSINESS.email}>{BUSINESS.email}</a></li>}
        </ul>}
      </aside>
      <div className="it-contact-form" id="proje-formu" tabIndex={-1}><ContactForm/></div>
    </div></section>
  </PentaPage>;
}
