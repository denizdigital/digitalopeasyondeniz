// Acceptance test for the seven service carousels: arrows to the last card and back, keyboard, mouse drag (desktop),
// and a real touch swipe gesture (CDP synthesizeScrollGesture, phone emulation). node scripts/carousel-test.mjs <base>
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const cases = [
  ['/hizmetler/sosyal-medya-reklamlari', '.mx-why-track'], ['/hizmetler/ads', '.mx-why-track'], ['/hizmetler/creative', '.mx-why-track'],
  ['/hizmetler/seo-geo', '.mx-why-track'], ['/hizmetler/commerce', '.mx-why-track'], ['/hizmetler/brand', '.mx-why-track'], ['/hizmetler/software', '.sw-process'],
];
const b = await chromium.launch({ channel: 'chrome' });
let fail = 0;
// A finger drag as real touch events (touchStart, moves, touchEnd), which Chrome turns into native scrolling.
async function swipe(p, x, y, dx, dy) {
  const cdp = await p.context().newCDPSession(p);
  const pt = (k) => [{ x: Math.round(x + dx * k), y: Math.round(y + dy * k), id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(0) });
  for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(i / 12) }); await p.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
const ok = (c, m) => { console.log(c ? '  ✓' : '  ✖', m); if (!c) fail++; };
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const phone = w < 800;
  console.log(`== ${w}x${h}`);
  for (const [path, sel] of cases) {
    const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone });
    await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1200);
    const root = p.locator(sel).first(); await root.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
    console.log(path);
    if (sel === '.sw-process') {
      const next = p.locator('.sw-process-nav .next'), prev = p.locator('.sw-process-nav .prev');
      const active = () => p.evaluate(() => [...document.querySelectorAll('.sw-process-bg img')].findIndex(i => i.dataset.active === 'true'));
      for (let i = 0; i < 5; i++) { await next.click(); await p.waitForTimeout(450); }
      ok(await active() === 5 && await next.isDisabled(), 'arrows reach step 06 with its own picture; next disabled at the end');
      for (let i = 0; i < 5; i++) { await prev.click(); await p.waitForTimeout(450); }
      ok(await active() === 0 && await prev.isDisabled(), 'arrows return to step 01');
      if (phone) {
        const box = await p.locator('.sw-process-steps').boundingBox();
        await swipe(p, box.x + box.width * .8, box.y + box.height / 2, -260, 0);
        await p.waitForTimeout(900);
        ok(await active() >= 1, 'a touch swipe moves the steps and the background follows');
      }
    } else {
      const track = root, next = p.locator('.mx-why-nav .next').first(), prev = p.locator('.mx-why-nav .prev').first();
      const left = () => track.evaluate(el => el.scrollLeft), max = await track.evaluate(el => el.scrollWidth - el.clientWidth);
      ok(await next.isVisible() && await prev.isDisabled(), 'arrows visible; previous disabled at the start');
      let presses = 0, last = -1;
      while (!(await next.isDisabled()) && presses < 12) { await next.click(); await p.waitForTimeout(650); const l = await left(); if (l <= last) break; last = l; presses++; }
      ok(Math.abs(await left() - max) < 4 && await next.isDisabled(), `arrows reach the last card (${presses} presses, each moves)`);
      const n = await track.evaluate(el => el.children.length);
      ok((await p.locator('.mx-why-nav .carousel-count').textContent()).includes(`${n} / ${n}`), 'counter shows the last card');
      while (!(await prev.isDisabled()) && presses-- > -2) { await prev.click(); await p.waitForTimeout(650); }
      ok(await left() < 4, 'arrows return to the first card');
      await track.focus(); await p.keyboard.press('End'); await p.waitForTimeout(800);
      ok(Math.abs(await left() - max) < 4, 'End key reaches the last card'); await p.keyboard.press('Home'); await p.waitForTimeout(800);
      if (phone) {
        const box = await track.boundingBox();
        await swipe(p, box.x + box.width * .8, box.y + 200, -300, 0);
        await p.waitForTimeout(1000);
        ok(await left() > 100, 'a touch swipe scrolls the cards');
        const y0 = await p.evaluate(() => scrollY);
        await swipe(p, box.x + box.width / 2, box.y + 300, 0, -300);
        await p.waitForTimeout(800);
        ok(await p.evaluate(() => scrollY) > y0 + 100, 'a vertical swipe over the cards still scrolls the page');
      } else {
        const box = await track.boundingBox();
        await p.mouse.move(box.x + box.width * .7, box.y + 200); await p.mouse.down(); await p.mouse.move(box.x + box.width * .3, box.y + 200, { steps: 8 }); await p.mouse.up();
        await p.waitForTimeout(900);
        ok(await left() > 100, 'mouse drag moves the cards');
      }
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal page overflow');
    }
    await p.close();
  }
}
await b.close();
console.log(fail ? `${fail} failures` : 'all passed');
process.exitCode = fail ? 1 : 0;
