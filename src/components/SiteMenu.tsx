import { useEffect, useRef, useState } from 'react';
import { SERVICES, servicePath } from '../config/experience';
import { ChannelLinks } from './ChannelLinks';
import { BrandLogo } from './BrandLogo';
import './siteMenu.css';

// Order follows the reference menu: services first, then the company pages.
export const siteLinks = [
  ['Kurumsal', '/hakkimizda'], ['Referanslar', '/referanslar'], ['Blog', '/blog'], ['İletişim', '/iletisim'],
] as const;

export function openServicesMenu() {
  window.dispatchEvent(new Event('ddo:services'));
}

const CLOSE_MS = 520;

export function SiteMenu({ afterIntro }: { afterIntro: boolean }) {
  const [visible, setVisible] = useState(!afterIntro);
  const [open, setOpen] = useState(false);
  // 'root' shows the five headings centred; 'services' moves them into a left column and lists the nine services beside them.
  const [level, setLevel] = useState<'root' | 'services'>('root');
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const dialog = useRef<HTMLDialogElement>(null), timer = useRef(0), opener = useRef<HTMLElement | null>(null);

  function show(services = false) {
    window.clearTimeout(timer.current);
    if (!dialog.current?.open) opener.current = document.activeElement as HTMLElement | null;
    setLevel(services ? 'services' : 'root');
    if (!dialog.current?.open) dialog.current?.showModal();
    setOpen(true);
    // One frame in the closed pose lets the sheet and the headings travel in.
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase('open')));
  }
  function hide(instant = false) {
    if (!dialog.current?.open) return;
    window.clearTimeout(timer.current);
    setPhase('closing');
    const finish = () => { dialog.current?.close(); };
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else timer.current = window.setTimeout(finish, CLOSE_MS);
  }

  useEffect(() => {
    const services = () => show(true);
    const leave = () => hide(true);
    window.addEventListener('ddo:services', services);
    window.addEventListener('pagehide', leave);
    if (location.hash === '#hizmet-menusu') {
      show(true);
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('ddo:services', services);
      window.removeEventListener('pagehide', leave);
    };
  }, []);
  useEffect(() => {
    if (!afterIntro) return;
    const title = document.getElementById('marka-yaklasimi');
    if (!title) return;
    const sync = () => setVisible(title.getBoundingClientRect().top <= 1);
    sync();
    const size = new ResizeObserver(sync);
    const intro = document.querySelector('.experience');
    if (intro) size.observe(intro);
    window.addEventListener('scroll', sync, { passive:true });
    window.addEventListener('resize', sync);
    return () => {
      size.disconnect();
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [afterIntro]);

  const path = location.pathname.split('/')[1];
  const current = (href: string) => href.slice(1) === path ? 'page' as const : undefined;
  const back = level === 'services';
  return <>
    <button className="site-menu-toggle" hidden={!visible} onClick={() => show()}
      aria-label="Menüyü aç" aria-expanded={open} aria-controls="site-menu" aria-haspopup="dialog"><span/><span/><span/></button>
    <dialog id="site-menu" ref={dialog} className="site-menu-panel" aria-label="Site menüsü" data-phase={phase} data-level={level}
      onCancel={event => { event.preventDefault(); if (back) setLevel('root'); else hide(); }}
      onClose={() => { setOpen(false); setPhase('closed'); setLevel('root'); opener.current?.focus?.({ preventScroll: true }); }}
      onClick={event => {
        if (event.target === event.currentTarget) hide();
        // Leaving the top layer before the page changes lets the cross-document transition run.
        else if ((event.target as HTMLElement).closest('a[href]:not([target])')) dialog.current?.close();
      }}>
      <a className="site-menu-logo" href="/" aria-label="DDO ana sayfa"><BrandLogo/></a>
      <div className="site-menu-sheet">
        <button className="site-menu-close" autoFocus aria-label={back ? 'Ana menüye dön' : 'Menüyü kapat'}
          onClick={() => { if (back) setLevel('root'); else hide(); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{back ? <path d="M19 12H5M11 6l-6 6 6 6"/> : <path d="M6 6l12 12M18 6L6 18"/>}</svg>
        </button>
        <nav className="menu-main" aria-label="Ana menü">
          <div className="menu-item" style={{ '--i': 0 } as React.CSSProperties}>
            <button className="menu-title" aria-expanded={back} aria-controls="menu-services" data-active={back} onClick={() => setLevel(back ? 'root' : 'services')}>Hizmetler</button>
          </div>
          {siteLinks.map(([label, href], i) => <div className="menu-item" key={href} style={{ '--i': i + 1 } as React.CSSProperties}>
            <a className="menu-title" href={href} aria-current={current(href)}>{label}</a>
          </div>)}
        </nav>
        <ul className="menu-services" id="menu-services" aria-label="Hizmetler" inert={!back}>
          {SERVICES.map((s, j) => <li key={s.id} style={{ '--j': j } as React.CSSProperties}>
            <a href={servicePath(s.id)} aria-current={location.pathname === servicePath(s.id) ? 'page' : undefined}><span aria-hidden="true">{String(j + 1).padStart(2, '0')}</span>{s.name}</a>
          </li>)}
        </ul>
        <div className="menu-foot">
          <a className="menu-cta" href="/iletisim">Projenizi konuşalım</a>
          <ChannelLinks className="menu-channels" compact/>
        </div>
      </div>
    </dialog>
  </>;
}
