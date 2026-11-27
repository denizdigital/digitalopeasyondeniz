import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { Glyph, SERVICE_GLYPH } from '../components/Glyph';
import { SERVICES, servicePath } from '../config/experience';
import { BUSINESS, phoneHref } from './business';
import { ChannelLinks } from '../components/ChannelLinks';
import type { mountOrbit } from '../three/ServiceOrbit';
import './footer.css';

// The sphere loads when the footer comes near and is disposed with it; off screen and in a hidden tab it stops drawing.
// It has no controls: it simply turns. Reduced motion shows the same sphere as a still frame; without WebGL a drawn sphere stands in.
function Sphere({ icons }: { icons: React.RefObject<HTMLUListElement | null> }) {
  const host = useRef<HTMLDivElement>(null), engine = useRef<ReturnType<typeof mountOrbit> | null>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = host.current!, motion = matchMedia('(prefers-reduced-motion: reduce)'); let near = false, ticket = 0, loading = false;
    const clear = () => { ticket++; loading = false; engine.current?.dispose(); engine.current = null; setLive(false); };
    async function sync() {
      if (!near || engine.current || loading) return;
      const n = ++ticket; loading = true;
      try {
        const { mountOrbit } = await import('../three/ServiceOrbit');
        const svgs = Array.from(icons.current?.querySelectorAll('svg') ?? []).map(svg => svg.outerHTML);
        if (n === ticket) { engine.current = mountOrbit(el, clear, { still: motion.matches, icons: svgs }); setLive(true); }
      } catch { if (n === ticket) clear(); } finally { if (n === ticket) loading = false; }
    }
    const restart = () => { clear(); void sync(); };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; void sync(); }, { rootMargin: '300px' });
    io.observe(el); motion.addEventListener('change', restart);
    return () => { ticket++; io.disconnect(); motion.removeEventListener('change', restart); engine.current?.dispose(); engine.current = null; };
  }, [icons]);
  return <div ref={host} className={'footer-sphere' + (live ? ' live' : '')} aria-hidden="true"/>;
}

// Layout after the reference footer: logo top left with the business details beneath it, the nine services on the right,
// and a thin legal row. The left half belongs to the sphere.
export function Footer() {
  const list = useRef<HTMLUListElement>(null);
  return <footer id="alt-menu" className="ddo-footer">
    <Sphere icons={list}/>
    <div className="footer-inner co-wrap">
      <div className="footer-brand">
        <a className="footer-logo" href="/" aria-label="DDO ana sayfa"><BrandLogo/></a>
        <address className="footer-business">
          <strong>{BUSINESS.name}</strong>
          <ul>
            {BUSINESS.phone && <li><span>Telefon</span><a href={phoneHref(BUSINESS.phone)}>{BUSINESS.phone.display}</a></li>}
            {BUSINESS.email && <li><span>E-posta</span><a href={'mailto:' + BUSINESS.email}>{BUSINESS.email}</a></li>}
            {BUSINESS.address && <li><span>Adres</span><span>{BUSINESS.address}</span></li>}
            <li><span>Hizmet bölgesi</span><span>{BUSINESS.area}</span></li>
          </ul>
          <ChannelLinks className="footer-channels"/>
        </address>
        <a className="footer-cta" href="/iletisim">Projenizi konuşalım</a>
      </div>
      <nav className="footer-services" aria-labelledby="footer-services-title">
        <h2 id="footer-services-title">Hizmetler</h2>
        <ul ref={list}>{SERVICES.map(s => <li key={s.id}><a href={servicePath(s.id)}><Glyph name={SERVICE_GLYPH[s.id]}/><span>{s.name}</span></a></li>)}</ul>
      </nav>
    </div>
    <div className="footer-base co-wrap"><small>© {new Date().getFullYear()} {BUSINESS.name}. Tüm hakları saklıdır.</small></div>
  </footer>;
}
