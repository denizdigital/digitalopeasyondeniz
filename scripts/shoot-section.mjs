// node scripts/shoot-section.mjs <base> <path> <w>x<h> <selector> <fractions,comma> <outPrefix> [reduce]
// Scrolls through a pinned section (0 = its top at the viewport top, 1 = its last pinned frame) and saves frames.
import { chromium } from '@playwright/test';
const [base, path, size, selector, fr, out, reduce] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu'] });
const mobile = w < 800;
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: reduce ? 'reduce' : 'no-preference' });
const errors = [];
p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
await p.goto(base + path, { waitUntil: 'load' }); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1200);
const box = await p.evaluate(s => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return { top: r.top + scrollY, height: el.offsetHeight }; }, selector);
const frames = fr.split(',').map(Number);
for (const f of frames) {
  const y = Math.round(box.top + Math.max(0, box.height - h) * f);
  await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(1300);
  await p.screenshot({ path: `${out}-${String(f).replace('.', '')}.png` });
}
const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(JSON.stringify({ selector, w, box, overflowX: over, errors: errors.slice(0, 5) }));
await b.close();
