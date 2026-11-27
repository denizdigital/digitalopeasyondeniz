// Screenshots at given scroll positions after load, optionally waiting first: node scripts/shoot-at.mjs <base> <path> <w>x<h> <out> <wait ms> <y,y,...|sel:selector:frac,...> [reduce]
import { chromium } from '@playwright/test';
const [base, path, size, out, wait = '1500', spec = '0', reduce] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu'] });
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, reducedMotion: reduce ? 'reduce' : 'no-preference' });
const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(Number(wait));
let ys;
if (spec.startsWith('sel:')) {
  const [, sel, fr] = spec.split(':');
  const box = await p.evaluate(s => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return { top: r.top + scrollY, height: el.offsetHeight }; }, sel);
  ys = fr.split(',').map(f => Math.round(box.top + Math.max(0, box.height - h) * Number(f)));
} else ys = spec.split(',').map(Number);
for (const [i, y] of ys.entries()) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}-${i}.png` }); }
console.log(JSON.stringify({ path, w, ys, overflowX: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errors: errors.slice(0, 5) }));
await b.close();
