// Read-only: Penta submenu (Hizmetlerimiz) open frames, desktop + mobile.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const out = 'outputs/penta-desktop-2026-11-23';
const b = await chromium.launch({ channel: 'chrome' });
for (const [tag, opts] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const p = await b.newPage(opts);
  await p.goto('https://www.pentayazilim.com/', { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(1500);
  const c = p.getByText('Anladım', { exact: true }); if (await c.isVisible().catch(()=>false)) await c.click();
  await p.locator('header button.menu-trigger').click(); await p.waitForTimeout(1300);
  const t = p.locator('.main-menu .item').first().locator('.title, button, a').first();
  await t.click().catch(e => console.log('fail', e.message.slice(0, 90)));
  for (const ms of [150, 400, 900]) { await p.waitForTimeout(ms === 150 ? 150 : ms === 400 ? 250 : 500); await p.screenshot({ path: `${out}/sub-${tag}-${ms}.png` }); }
  const s = await p.evaluate(() => { const m = document.querySelector('.main-menu .item'); return m?.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>').replace(/class="([^"]{0,300})[^"]*"/g, 'class="$1"').slice(0, 5000); });
  writeFileSync(`${out}/sub-${tag}.html`, s || '');
  // open a category if accordion
  const acc = p.locator('.submenu-item.has-child').first();
  if (await acc.count()) { await acc.click().catch(()=>{}); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/sub-${tag}-acc.png` }); }
  await p.close();
}
await b.close();
