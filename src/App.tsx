import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { initialMotion, SCENES, SERVICES, VIEWPORT } from './config/experience';
import { StaticSphere } from './components/StaticSphere';
import { BrandLogo } from './components/BrandLogo';
import { useExperienceTimeline } from './experience/useExperienceTimeline';
import { StaticWorlds } from './worlds/StaticWorlds';
import { PAGE_GRID } from './config/growth';
import { CorporateHome } from './corporate/CorporateSite';
import { ConceptDeck } from './experience/ConceptDeck';
import { serviceHref } from './three/serviceTiles';
import { bootDone } from './boot';
const SphereCanvas = lazy(() => import('./three/SphereCanvas'));
class CanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => { const media = matchMedia(query); const update = () => setMatches(media.matches); media.addEventListener('change', update); return () => media.removeEventListener('change', update); }, [query]);
  return matches;
}
export function App() {
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const [webgl, setWebgl] = useState(() => { try { const context = document.createElement('canvas').getContext('webgl2'); const supported = !!context; context?.getExtension('WEBGL_lose_context')?.loseContext(); return supported; } catch { return false; } });
  const [ready, setReady] = useState(false), [active, setActive] = useState(0), [replay, setReplay] = useState(0);
  const motion = useRef(initialMotion()), render = useRef<(() => void) | null>(null);
  const experience = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const inspector = useRef<HTMLDivElement>(null), labels = useRef<HTMLOListElement>(null), links = useRef<HTMLOListElement>(null);
  const reduced = reducedMotion || !webgl;
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4;
  const subscribe = useCallback((fn: (() => void) | null) => { render.current = fn; }, []);
  const onReady = useCallback(() => setReady(true), []), onLost = useCallback(() => setWebgl(false), []);
  useExperienceTimeline({ disabled: reduced, ready, replay, motion, render, experience, stage, setActive });
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      window.scrollTo({ top: 0, behavior: 'instant' });
      setReplay(value => value + 1);
    }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);
  // The loading mark lifts once the sphere has drawn its first frame, or at once for the still version.
  useEffect(() => { if (ready || reduced) bootDone(); }, [ready, reduced]);
  function replayIntro() {
    window.scrollTo({ top: 0, behavior: 'instant' }); setReplay(value => value + 1);
    document.querySelector<HTMLAnchorElement>('.site-header a')?.focus({ preventScroll: true });
  }
  return <div className="site-layout" style={{ '--page-max': `${PAGE_GRID.maxWidth}px`, '--page-inset-mobile': `${PAGE_GRID.mobileInset}px`, '--page-inset-desktop': `${PAGE_GRID.desktopInset}px` } as React.CSSProperties}><main>
    <section ref={experience} className={`experience ${reduced ? 'is-static' : ''}`} style={{ '--scroll-screens': VIEWPORT.scrollScreens } as React.CSSProperties} aria-label="DDO dijital operasyon sistemi">
      <div ref={stage} className="stage" data-scene={reduced?'07':SCENES[active].id}>
        <header className="site-header"><a className="brand-home" href="#" aria-label="DDO başlangıç" onClick={event=>{event.preventDefault();replayIntro();}}><BrandLogo/></a></header>
        <div className="eyebrow"><span/> DİJİTAL OPERASYON ORTAĞINIZ</div>
        {reduced ? <StaticWorlds/> : <div className="canvas-layer" aria-hidden="true"><CanvasBoundary onFailure={onLost} fallback={<StaticSphere/>}><Suspense fallback={<div className="loading" role="status">Sistem hazırlanıyor…</div>}><SphereCanvas motion={motion} subscribe={subscribe} onReady={onReady} onLost={onLost} lowPower={lowPower} inspector={inspector} labels={labels} links={links}/></Suspense></CanvasBoundary></div>}
        {!reduced&&<ol ref={labels} className="segment-labels" aria-hidden="true">{SERVICES.map(service=><li key={service.id}><span/>{service.short}</li>)}</ol>}
        {!reduced&&<div ref={inspector} className="sphere-inspector" tabIndex={0} role="group" aria-roledescription="3D nesne" aria-label="Küreyi incele. Sürükleyin ya da ok tuşlarıyla döndürün."/>}
        {!reduced&&<ol ref={links} className="tile-links" aria-label="Hizmetler" data-active="false">{SERVICES.map((service,index)=><li key={service.id}><a href={serviceHref(index)}><span className="sr-only">{service.name}</span></a></li>)}</ol>}
        {!reduced&&<div className="intro-lockup"><BrandLogo large/></div>}
        <div className="horizon" aria-hidden="true"><div/></div>
        <h1 className="sr-only">{reduced ? 'DDO dijital operasyon hizmetleri' : 'Dijitalin her parçası. Bir arada.'}</h1>
        <ol className="sr-only" aria-label="Birlikte çalışan dokuz hizmet">{SERVICES.map(service=><li key={service.id}>{service.name}</li>)}</ol>
        <footer className="stage-footer"><span className="scroll-prompt" aria-hidden="true"><span>↓</span></span></footer>
        {!reduced&&<div className="progress-track" aria-hidden="true"><span/></div>}
        {!reduced&&!ready&&<p className="sr-only" role="status">3D deneyim yükleniyor.</p>}
      </div>
    </section>
    <ConceptDeck/>
    <CorporateHome/>
  </main></div>;
}


