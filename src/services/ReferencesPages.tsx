import { useCallback, useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { SERVICES, servicePath } from '../config/experience';
import { loadReference, refCover, useReferences, type RefDetail } from '../corporate/referenceStore';
import { Closing, Crumb, FeaturedRefs, Glyph, PentaPage, Topbar } from './kit';
import { NotFound } from '../corporate/NotFound';
import './pages.css';

// Reference list and project detail, following the reference's Referanslar and Ece Boya pages.
// Records come from the reference panel (/admin); only published ones reach these pages.
const normalize = (value: string) => value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i').trim();
const serviceName = (id: string) => SERVICES.find(s => s.id === id)?.name ?? '';
const RECENT_DAYS = 120;

export function ReferencesListPage() {
  const [filter, setFilter] = useState<string>('');
  const [recent, setRecent] = useState(false);
  const [query, setQuery] = useState('');
  const projects = useReferences();
  const disciplines = useMemo(() => [...new Set((projects ?? []).flatMap(p => p.disciplines))], [projects]);
  const isRecent = (p: { publishedAt: string | null }) => Boolean(p.publishedAt) && Date.now() - Date.parse(p.publishedAt!) < RECENT_DAYS * 864e5;
  const shown = useMemo(() => (projects ?? []).filter(p => (!filter || p.disciplines.includes(filter)) && (!recent || isRecent(p))
    && (!query || normalize([p.title, p.kind, serviceName(p.category), ...p.disciplines].join(' ')).includes(normalize(query)))), [projects, filter, recent, query]);
  return <PentaPage className="rf-page">
    <section className="mx-hero rf-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <div className="mx-hero-copy mx-wrap"><h1>Markanızın da Farkını <br/>Gösteren Bir Projesi Olsun</h1><Crumb label="Referanslar" href="/referanslar"/><span className="rf-down" aria-hidden="true"><Glyph name="chevron"/></span></div>
      <div className="rf-filters mx-wrap" role="group" aria-label="Referansları filtrele">
        <label className="rf-select"><Glyph name="layers"/><select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Disiplin"><option value="">Filtrele</option>{disciplines.map(d => <option key={d}>{d}</option>)}</select></label>
        <button aria-pressed={!recent && !filter && !query} onClick={() => { setFilter(''); setRecent(false); setQuery(''); }}>Hepsi</button>
        <button aria-pressed={recent} onClick={() => setRecent(r => !r)}>Yeni Eklenenler</button>
        <label className="rf-search"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Ara" aria-label="Referans ara"/><Glyph name="search"/></label>
      </div>
    </section>
    <section className="mx-section rf-list">
      <div className="mx-wrap narrow">
        {projects === null ? <p className="rf-empty" role="status">Projeler yükleniyor…</p> : shown.length ? <div className="rf-grid">{shown.map(p => <a key={p.slug} className="rf-card mx-reveal" href={'/referanslar/' + p.slug}>
          <div className="rf-card-image"><img src={refCover(p)} alt={p.cover?.alt ?? ''} loading="lazy"/></div>
          <div className="rf-tags">{p.disciplines.map(d => <span key={d}>{d}</span>)}{p.stage === 'in_progress' && <span className="rf-stage">Çalışma sürüyor</span>}</div><h2>{p.title}</h2>
          <p className="rf-summary">{p.summary}</p>
        </a>)}</div> : <p className="rf-empty">Bu filtreyle eşleşen bir proje yok.</p>}
      </div>
    </section>
    <Closing quote="Her proje, bir sonraki sorunun cevabını da öğretir." back="Referanslarımız, birlikte çözdüğümüz soruların kaydıdır." cta={{ href: '/iletisim', label: 'Projenizi başlatın' }}/>
  </PentaPage>;
}

export function ReferenceDetailRoute({ slug }: { slug: string }) {
  const [project, setProject] = useState<RefDetail | null | undefined>(undefined);
  useEffect(() => { let live = true; loadReference(slug).then(p => { if (live) setProject(p); }); return () => { live = false; }; }, [slug]);
  useEffect(() => {
    if (project === undefined) return;
    document.title = (project ? project.title + ' · Referanslar' : 'Sayfa bulunamadı') + ' · DDO';
    if (project) document.querySelector('meta[name="description"]')?.setAttribute('content', project.summary);
  }, [project]);
  if (project === undefined) return <div className="co-wrap co-block ref-loading" role="status" aria-live="polite">Proje yükleniyor…</div>;
  if (!project) return <NotFound/>;
  return <ReferenceDetailPage project={project}/>;
}

export function ReferenceDetailPage({ project }: { project: RefDetail }) {
  const [lead, phone, desk, ...more] = project.sections;
  const shots = project.gallery;
  const phoneShot = shots[0] ?? project.cover, deskShot = shots[1] ?? project.cover;
  const service = serviceName(project.category);
  const motion = useCallback((page: HTMLElement) => {
    // Devices drift against the copy; gallery frames slide in from alternating sides.
    page.querySelectorAll<HTMLElement>('.rd-device').forEach(el => gsap.fromTo(el, { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }));
    page.querySelectorAll<HTMLElement>('.rd-shot').forEach((el, i) => gsap.from(el, { xPercent: i % 2 ? 30 : -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: 1 } }));
  }, []);
  return <PentaPage motion={motion} className="rd-page">
    <section className="mx-hero rd-hero">
      <div className="mx-hero-glow" aria-hidden="true"/>
      <Topbar/>
      <div className="mx-wrap rd-intro">
        <div className="rd-intro-copy">
          <nav className="mx-crumb" aria-label="Sayfa yolu"><a href="/">Ana sayfa</a><span>/</span><a href="/referanslar">Referanslar</a></nav>
          {project.logo && <img className="rd-logo" src={project.logo.url} alt={project.logo.alt}/>}
          <h1>{project.title}</h1>
          <dl className="rd-meta">{project.kind && <div><dt>Proje türü</dt><dd>{project.kind}</dd></div>}{service && <div><dt>Hizmet</dt><dd><a href={servicePath(project.category)}>{service}</a></dd></div>}{project.disciplines.length > 0 && <div><dt>Kapsam</dt><dd>{project.disciplines.join(' + ')}</dd></div>}{project.stage === 'in_progress' && <div><dt>Durum</dt><dd>Çalışma sürüyor</dd></div>}</dl>
          <div className="rd-actions">{project.preview && <a className="mx-button ghost" href={project.preview.href}>{project.preview.label}<Glyph name="arrow"/></a>}<a className="mx-button" href="/iletisim">Benzer bir proje başlatın<Glyph name="arrow"/></a></div>
        </div>
        {project.cover && <div className="rd-device laptop"><div className="rd-screen"><img src={project.cover.url} alt={project.cover.alt}/></div></div>}
      </div>
    </section>
    {lead && <section className="mx-section rd-story"><div className="mx-wrap narrow mx-reveal"><h2 className="mx-h2 center"><span className="mx-strong">{project.title}</span><br/><span className="mx-muted">{lead.heading}</span></h2><p>{project.summary} {lead.body}</p></div></section>}
    {phone && <section className="mx-section rd-split"><div className="mx-wrap narrow rd-split-inner">
      {phoneShot && <div className="rd-device phone"><div className="rd-screen"><img src={phoneShot.url} alt={phoneShot.alt} loading="lazy"/></div></div>}
      <div className="rd-split-copy mx-reveal"><h2 className="mx-h2 left"><span className="mx-strong">{phone.heading}</span></h2><p>{phone.body}</p></div>
    </div></section>}
    {desk && <section className="mx-section rd-split reverse"><div className="mx-wrap narrow rd-split-inner">
      <div className="rd-split-copy mx-reveal"><h2 className="mx-h2 left"><span className="mx-strong">{desk.heading}</span></h2><p>{desk.body}</p></div>
      {deskShot && <div className="rd-device laptop tilted"><div className="rd-screen"><img src={deskShot.url} alt={deskShot.alt} loading="lazy"/></div></div>}
    </div></section>}
    {more.map((s, i) => <section key={i} className="mx-section rd-more"><div className="mx-wrap narrow mx-reveal"><h2 className="mx-h2 left"><span className="mx-strong">{s.heading}</span></h2><p>{s.body}</p></div></section>)}
    {shots.length > 0 && <section className="mx-section rd-gallery">
      <div className="mx-wrap narrow"><div className="rd-gallery-head mx-reveal"><h2 className="mx-h2 center"><span className="mx-muted">Proje</span> <span className="mx-strong">Galerisi</span></h2>{project.preview && <a className="mx-button light" href={project.preview.href}>{project.preview.label}</a>}</div>
        <div className="rd-shots" data-count={Math.min(shots.length, 5)}>{shots.slice(0, 5).map((img, i) => <div key={img.url + i} className={'rd-shot s' + i}><img src={img.url} alt={img.alt} loading="lazy"/></div>)}</div>
        {shots.length > 5 && <div className="rd-shots-more">{shots.slice(5).map((img, i) => <div key={img.url + i} className="rd-shot-plain mx-reveal"><img src={img.url} alt={img.alt} loading="lazy"/></div>)}</div>}</div>
    </section>}
    <FeaturedRefs exclude={project.slug}/>
    <Closing quote="Bir proje, ilk soruyu doğru sormakla başlar." back="Ne yapacağımızı değil, neyi çözmek istediğimizi birlikte yazarız." cta={{ href: '/iletisim', label: 'Projenizi başlatın' }}/>
  </PentaPage>;
}
