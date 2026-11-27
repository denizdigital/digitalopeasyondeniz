// Carousels (arrows + touch swipe), tap-to-flip, reload of a sub page, and GSAP cleanup between page visits.
// node scripts/interaction-check.mjs <base> <w>x<h>
import { chromium } from '@playwright/test';
const [base, size] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const m = w < 800;
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
const errors = []; p.on('pageerror', e => errors.push(e.message));
const out = {};
const press = async sel => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); m ? await l.tap() : await l.click(); await p.waitForTimeout(700); };
const swipe = async (sel, dx) => { const r = await p.locator(sel).first().boundingBox(); const cdp = await p.context().newCDPSession(p);
  const y = r.y + r.height / 2, x0 = r.x + r.width * (dx < 0 ? .8 : .2);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + dx * i / 8, y: y + i }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(900); };

await p.goto(base + '/hizmetler/seo', { waitUntil: 'networkidle' });
// Service boxes rail (phones): arrows and swipe.
if (m) {
  const sl = () => p.evaluate(() => document.querySelector('.mx-box-grid').scrollLeft);
  const a = await sl(); await press('.mx-box-nav .next'); const bArrow = await sl(); await swipe('.mx-box-grid', -250); const cSwipe = await sl(); await press('.mx-box-nav .prev'); const dBack = await sl();
  out.boxes = { start: a, afterNext: bArrow, afterSwipe: cSwipe, afterPrev: dBack };
}
// Tools carousel: arrows, then a horizontal drag/swipe.
const active = () => p.evaluate(() => [...document.querySelectorAll('.mx-tool')].findIndex(t => t.dataset.offset === '0'));
const t0 = await active(); await press('.mx-carousel > .mx-nav.next'); const t1 = await active();
if (m) await swipe('.mx-carousel-track', -200); else { const r = await p.locator('.mx-carousel').boundingBox(); await p.mouse.move(r.x + r.width * .7, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + r.width * .3, r.y + r.height / 2, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(700); }
const t2 = await active(); await press('.mx-carousel > .mx-nav.prev'); const t3 = await active();
out.tools = [t0, t1, t2, t3];
// Approach cards: arrows (phones) and tap opens the copy.
const why = () => p.evaluate(() => document.querySelector('.mx-why-track').scrollLeft);
if (m) { const a = await why(); await press('.mx-why-nav .next'); out.approachArrow = [a, await why()]; }
await press('.mx-why-card'); out.approachTap = await p.evaluate(() => { const c = document.querySelector('.mx-why-card'); return [c.dataset.open, getComputedStyle(c.querySelector('.mx-why-copy p')).opacity]; });
// Quote flips on tap.
await press('.mx-quote'); await p.waitForTimeout(500); out.quoteFlip = await p.evaluate(() => [document.querySelector('.mx-quote').dataset.flipped, getComputedStyle(document.querySelector('.mx-quote-back')).opacity]);
// FAQ toggle.
await press('.mx-faq-list details:nth-child(2) summary'); out.faq = await p.evaluate(() => document.querySelector('.mx-faq-list details:nth-child(2)').open);
// Home rails arrows.
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.getElementById('hizmet-kartlari').scrollIntoView()); await p.waitForTimeout(600);
const rail = () => p.evaluate(() => document.getElementById('hizmet-kartlari').scrollLeft);
const r0 = await rail(); await press('.home-arrows button:last-child'); const r1 = await rail(); if (m) await swipe('#hizmet-kartlari', -220); const r2 = await rail();
out.homeRail = [r0, r1, r2];
// Featured references carousel on the software page.
await p.goto(base + '/hizmetler/software', { waitUntil: 'networkidle' });
const fe = () => p.evaluate(() => document.querySelector('.mx-featured-track').scrollLeft);
const f0 = await fe(); await press('.mx-featured-nav .next'); out.featured = [f0, await fe()];
// Step carousel (software process).
const stepNow = () => p.evaluate(() => [...document.querySelectorAll('.sw-process-steps button')].findIndex(x => x.hasAttribute('aria-current')));
const s0 = await stepNow(); await press('.sw-process-nav button:last-child').catch(() => {}); out.stepCarousel = [s0, await stepNow()];
// GSAP cleanup: triggers of a page must not survive into the next page (full page loads), and reload keeps the sub page.
const n1 = await p.evaluate(() => ScrollTrigger.getAll().length);
await p.evaluate(() => scrollTo(0, 4000)); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
out.reload = await p.evaluate(() => ({ title: document.title, h1: document.querySelector('h1')?.textContent, triggers: ScrollTrigger.getAll().length, pinSpacers: document.querySelectorAll('.pin-spacer').length }));
out.triggersBeforeReload = n1;
await p.goto(base + '/hizmetler/brand', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
out.brandAfterSoftware = await p.evaluate(() => ({ triggers: ScrollTrigger.getAll().length, swLeft: document.querySelectorAll('.sw-line').length }));
console.log(JSON.stringify({ w, ...out, errors }));
await b.close();
