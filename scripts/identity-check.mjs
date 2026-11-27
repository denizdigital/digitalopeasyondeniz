// Identity scene: frames across the scroll, forward and back. node scripts/identity-check.mjs <base> <outDir> <w>x<h>
import { chromium } from '@playwright/test';
const [base, out, size] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] });
const m = w < 800;
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', x => x.type() === 'error' && errors.push(x.text()));
await p.goto(base + '/hizmetler/brand', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
const span = await p.evaluate(() => { const s = document.querySelector('.identity-scene'); return { top: s.offsetTop, len: s.offsetHeight - innerHeight }; });
const res = [];
for (const f of [0, .06, .16, .3, .4, .6, .78, .9, 1, .6, .3, 0]) {
  await p.evaluate(y => scrollTo(0, y), span.top + span.len * f); await p.waitForTimeout(700);
  const st = await p.evaluate(() => ({ p: document.querySelector('.atelier-viewport')?.dataset.progress, door: getComputedStyle(document.querySelector('.atelier-door')).transform.slice(0, 30), cap: document.querySelector('.atelier-caption p').textContent }));
  res.push([f, st.p, st.cap.slice(0, 12)]);
  await p.screenshot({ path: `${out}/id-${w}-${String(f).replace('.', '')}-${res.length}.png` });
}
console.log(JSON.stringify({ w, span, res, errors: errors.slice(0, 4) }));
await b.close();
