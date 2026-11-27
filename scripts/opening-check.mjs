// Opening sphere: scroll forward/back drives the scene; leaving and returning keeps the opening. node scripts/opening-check.mjs <base> <outDir> <w>x<h>
import { chromium } from '@playwright/test';
const [base, out, size] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] });
const m = w < 800;
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
const errors = []; p.on('pageerror', e => errors.push(e.message));
const state = () => p.evaluate(() => { const s = document.querySelector('.stage'); return s && { scene: s.dataset.scene, phase: s.dataset.phase, progress: s.style.getPropertyValue('--progress'), canvas: !!document.querySelector('.canvas-layer canvas') }; });
await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
const len = await p.evaluate(() => { const e = document.querySelector('.experience'); return e.offsetHeight - innerHeight; });
const seq = [];
for (const f of [0, .25, .5, .75, 1, .5, 0]) { await p.evaluate(y => scrollTo(0, y), len * f); await p.waitForTimeout(1200); seq.push([f, await state()]); await p.screenshot({ path: `${out}/open-${w}-${seq.length}.png` }); }
// Leave to a service page through the menu toggle region, then return with the browser back button.
await p.evaluate(() => scrollTo(0, document.querySelector('#marka-yaklasimi')?.getBoundingClientRect().top + scrollY + 10 || 0)); await p.waitForTimeout(600);
await p.goto(base + '/hizmetler/seo', { waitUntil: 'networkidle' });
await p.goBack({ waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
const back = { y: await p.evaluate(() => scrollY), ...(await state()) };
await p.evaluate(y => scrollTo(0, y), len * .5); await p.waitForTimeout(1200); const backMid = await state();
// Fresh entry by link (logo) from another page.
await p.goto(base + '/blog', { waitUntil: 'networkidle' }); await p.click('.footer-logo'); await p.waitForURL(base + '/'); await p.waitForTimeout(3000);
const relink = await state();
console.log(JSON.stringify({ w, len, seq, back, backMid, relink, errors }));
await b.close();
