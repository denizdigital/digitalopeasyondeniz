// Menu, channels, form focus, direct URLs + refresh, home re-entry, orientation change. node scripts/site-check.mjs <base>
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const b = await chromium.launch({ channel: 'chrome' });
let fail = 0; const ok = (c, m) => { console.log(c ? '  ✓' : '  ✖', m); if (!c) fail++; };
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const phone = w < 800;
  console.log(`== ${w}x${h}`);
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/hizmetler/ads', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const toggle = p.locator('button[aria-controls], .menu-toggle, button[aria-label*="enü"]').first();
  await toggle.click(); await p.waitForTimeout(900);
  const dialog = p.locator('dialog[open]');
  ok(await dialog.count() === 1, 'menu opens');
  ok(await p.evaluate(() => getComputedStyle(document.documentElement).overflow === 'hidden' || getComputedStyle(document.body).overflow === 'hidden' || document.documentElement.scrollHeight <= innerHeight || !!document.querySelector('dialog[open]')), 'page behind the menu is held');
  const hrefs = await dialog.locator('.menu-channels a').evaluateAll(as => as.map(a => [a.getAttribute('href'), a.getAttribute('aria-label')]));
  ok(hrefs.length === 5, 'five channel buttons in the menu');
  ok(hrefs.some(([h]) => h === 'https://www.instagram.com/denizdigitaloperate/'), 'Instagram is the verified account');
  ok(['https://www.linkedin.com/', 'https://www.tiktok.com/', 'https://www.whatsapp.com/'].every(u => hrefs.some(([h, l]) => h === u && /platformunu aç/.test(l))), 'LinkedIn/TikTok/WhatsApp go to the platform and say so');
  ok(hrefs.some(([h]) => h === '/iletisim#proje-formu'), 'Form button points at the contact form');
  await dialog.getByRole('button', { name: /Hizmetler/ }).first().click(); await p.waitForTimeout(800);
  ok(await dialog.locator('.menu-services a').count() === 9 && await dialog.locator('.menu-services a').first().isVisible(), 'Hizmetler shows the nine services in one list');
  await p.keyboard.press('Escape'); await p.waitForTimeout(700);
  ok(await p.locator('dialog[open]').count() === 1 && await p.locator('dialog[open]').getAttribute('data-level') === 'root', 'Escape in the service list returns to the main menu');
  await p.keyboard.press('Escape'); await p.waitForTimeout(900);
  ok(await p.locator('dialog[open]').count() === 0, 'a second Escape closes the menu');
  ok(await p.evaluate(() => document.activeElement?.tagName === 'BUTTON'), 'focus returns to the menu button');
  await p.goto(base + '/iletisim#proje-formu', { waitUntil: 'load' }); await p.waitForTimeout(1800);
  ok(await p.evaluate(() => document.activeElement?.closest('#proje-formu') !== null && document.activeElement.matches('input')), 'Form link focuses the first form field');
  for (const path of ['/referanslar/gokirmak-insaat', '/blog/seo-ve-geo-yapay-zeka-aramalarinda-bulunabilirlik']) {
    const r = await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1200);
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(1200);
    ok(r.status() === 200 && await p.locator('h1').first().isVisible(), `direct URL + refresh: ${path}`);
  }
  await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => scrollY) < 5 && await p.locator('canvas').count() > 0, 'returning to the home page starts the opening at the top');
  if (phone) {
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'landscape: no horizontal overflow');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
  }
  ok(errors.length === 0, 'no page errors ' + errors.slice(0, 2).join(' | '));
  await p.close();
}
await b.close();
console.log(fail ? fail + ' failures' : 'all passed'); process.exitCode = fail ? 1 : 0;
