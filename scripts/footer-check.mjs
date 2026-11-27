// Footer sphere: rotation while visible, pause off screen, link reachability. node scripts/footer-check.mjs <base> <outDir> [path]
import { chromium } from '@playwright/test';
const [base, out, path = '/blog'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] });
for (const [w, h] of [[390, 844], [1440, 900], [360, 780], [430, 932]]) {
  const m = w < 800;
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(2500);
  const grab = () => p.evaluate(() => document.querySelector('.footer-sphere')?.dataset.turn ?? 'none');
  const a = await grab(); await p.waitForTimeout(1500); const bb = await grab();
  await p.screenshot({ path: `${out}/footer-${w}.png` });
  // Off screen: the drawing must stop (same frame twice).
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  const c1 = await grab(); await p.waitForTimeout(1200); const c2 = await grab();
  const overlap = await p.evaluate(() => { const r = [...document.querySelectorAll('.footer-nav a, .footer-nav button, .footer-cta, .footer-contact a')].map(e => e.getBoundingClientRect()); return r.filter(x => x.right > innerWidth + 1 || x.left < -1).length; });
  console.log(JSON.stringify({ w, turn: [a, bb, c1, c2], rotating: a !== bb, pausedOffscreen: c1 === c2, clippedLinks: overlap, overflowX: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errors }));
  await p.close();
}
await b.close();
