// Diagnoses the horizontal card tracks: geometry, what sits on top of the cards, and whether the arrows move them.
// node scripts/probe-carousels.mjs <base> <w>x<h>
import { chromium } from '@playwright/test';
const [base, size = '390x844'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const pages = ['/hizmetler/sosyal-medya-reklamlari', '/hizmetler/ads', '/hizmetler/creative', '/hizmetler/seo-geo', '/hizmetler/commerce', '/hizmetler/brand'];
const b = await chromium.launch({ channel: 'chrome' });
for (const path of pages) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 });
  await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  const track = p.locator('.mx-why-track').first();
  await track.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  const info = await track.evaluate(el => {
    const r = el.getBoundingClientRect(), card = el.firstElementChild.getBoundingClientRect();
    const top = document.elementFromPoint(card.left + card.width / 2, card.top + card.height / 2);
    const cs = getComputedStyle(el);
    return { scrollW: el.scrollWidth, clientW: el.clientWidth, cards: el.children.length, cardW: Math.round(card.width), trackTop: Math.round(r.top),
      overflowX: cs.overflowX, touch: cs.touchAction, onTop: top ? (el.contains(top) ? 'track' : top.className || top.tagName) : null,
      nav: getComputedStyle(document.querySelector('.mx-why-nav')).display, transform: getComputedStyle(el).transform };
  });
  const next = p.locator('.mx-why-nav .next').first();
  let moved = null;
  if (await next.isVisible()) { const before = await track.evaluate(el => el.scrollLeft); await next.click(); await p.waitForTimeout(700); moved = (await track.evaluate(el => el.scrollLeft)) - before; }
  console.log(path, JSON.stringify({ ...info, arrowMoved: moved }));
  await p.close();
}
await b.close();
