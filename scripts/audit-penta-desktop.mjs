// Read-only desktop reference audit of pentayazilim.com: menu, footer, home scene list.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const out = 'outputs/penta-desktop-2026-11-23';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('https://www.pentayazilim.com/', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2500);
const consent = p.getByText('Anladım', { exact: true });
if (await consent.isVisible().catch(()=>false)) await consent.click();
await p.screenshot({ path: `${out}/home-00.png` });
const H = await p.evaluate(() => document.documentElement.scrollHeight);
let i = 1;
for (let y = 900; y < H; y += 900) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/home-${String(i++).padStart(2,'0')}.png` }); }
const info = await p.evaluate(() => ({
  H: document.documentElement.scrollHeight,
  triggers: (window.ScrollTrigger?.getAll() ?? []).map(t => ({ trigger: (t.trigger?.className||'').toString().slice(0,60), start: Math.round(t.start), end: Math.round(t.end), pin: !!t.pin, scrub: t.vars.scrub })),
  sliders: [...document.querySelectorAll('.swiper')].map(e => ({ class: e.className.slice(0,60), slides: e.swiper?.slides?.length, speed: e.swiper?.params?.speed, effect: e.swiper?.params?.effect })),
  footer: (() => { const f = document.querySelector('footer'); if (!f) return null; const cs = getComputedStyle(f); return { h: f.offsetHeight, bg: cs.backgroundColor, html: f.innerText.slice(0, 1500), cols: [...f.querySelectorAll('ul,nav,h3,h4,h5,h6')].map(e => e.tagName + ':' + e.innerText.replace(/\s+/g,' ').slice(0,120)) }; })(),
}));
await p.evaluate(() => document.querySelector('footer')?.scrollIntoView());
await p.waitForTimeout(1200);
const fb = await p.evaluate(() => { const f = document.querySelector('footer'); const r = f.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; });
await p.screenshot({ path: `${out}/footer-full.png`, fullPage: true, clip: { x: 0, y: fb.y, width: 1440, height: Math.min(fb.h, 2000) } });
// Menu
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
const toggles = await p.evaluate(() => [...document.querySelectorAll('button, a, div[class*="menu"], div[class*="hamburger"]')].filter(e => /menu|hamburger|toggle|burger/i.test(e.className + ' ' + (e.getAttribute('aria-label')||''))).slice(0, 15).map(e => e.tagName + '.' + e.className.toString().slice(0,80)));
info.toggles = toggles;
writeFileSync(`${out}/info.json`, JSON.stringify(info, null, 2));
console.log(JSON.stringify({ H: info.H, triggers: info.triggers.length, toggles }, null, 1));
await b.close();
