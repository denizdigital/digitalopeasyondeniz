import React from 'react';
import ReactDOM from 'react-dom/client';
import './brand/palette.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-ext-500.css';
import { App } from './App';
import { CorporatePage } from './corporate/CorporateSite';
import { SiteMenu } from './components/SiteMenu';
import { bootDone } from './boot';
import './styles.css';
import './brand/editorial.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
// Exposed for the motion audit (scripts/motion-audit.mjs); read-only use.
(window as unknown as { ScrollTrigger: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger;
// Addresses that moved when services were renamed (the production server answers these with 301 first).
const moved: Record<string, string> = { '/hizmetler/meta': '/hizmetler/sosyal-medya-reklamlari', '/hizmetler/seo': '/hizmetler/seo-geo' };
let route = location.pathname.replace(/\/+$/, '') || '/';
if (route.startsWith('/projeler')) route = route.replace('/projeler', '/referanslar');
if (moved[route] || route !== (location.pathname.replace(/\/+$/, '') || '/')) history.replaceState(null, '', (moved[route] ?? route) + location.search + location.hash);
route = moved[route] ?? route;
if (route === '/hizmetler') history.replaceState(null, '', '/#hizmet-menusu');
const opening = ['/', '/anasayfa', '/index.html', '/hizmetler'].includes(route);
if (opening) {
  history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo({top:0, behavior:'instant'});
}
// A failed or slow start never keeps the loading mark on screen.
window.setTimeout(bootDone, 6000);
window.addEventListener('error', bootDone, { once: true });
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><SiteMenu afterIntro={opening}/>{opening ? <App/> : <CorporatePage/>}</React.StrictMode>
);
