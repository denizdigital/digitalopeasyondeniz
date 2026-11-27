// Read-only: Penta desktop + mobile menu open/close frames and submenu.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const out = 'outputs/penta-desktop-2026-11-23';
const b = await chromium.launch({ channel: 'chrome' });
for (const [tag, opts] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const p = await b.newPage(opts);
  await p.goto('https://www.pentayazilim.com/', { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(2000);
  const c = p.getByText('Anladım', { exact: true }); if (await c.isVisible().catch(()=>false)) await c.click();
  const header = await p.evaluate(() => { const h = document.querySelector('header'); return h ? h.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g,'<svg/>').slice(0, 3000) : null; });
  writeFileSync(`${out}/menu-header-${tag}.html`, header || '');
  await p.screenshot({ path: `${out}/menu-${tag}-0-closed.png` });
  const opener = await p.evaluate(() => {
    const cands = [...document.querySelectorAll('header button, header [role=button], header .menu-button, header [class*="menu"]')].filter(e => e.getBoundingClientRect().width > 0);
    return cands.map(e => e.tagName + '|' + e.className.toString().slice(0, 100) + '|' + e.innerText.slice(0, 30));
  });
  console.log(tag, opener.slice(0, 8));
  const btn = p.locator('header button.menu-trigger').first();
  await btn.click().catch(e => console.log('click fail', e.message.slice(0, 80)));
  for (const t of [120, 300, 600, 1200]) { await p.waitForTimeout(t === 120 ? 120 : t - 120); await p.screenshot({ path: `${out}/menu-${tag}-1-open-${t}.png` }); }
  const menuState = await p.evaluate(() => { const m = document.querySelector('.menu-content'); const bg = document.querySelector('.menu-background'); const g = e => e && { cls: e.className.slice(0, 400), t: getComputedStyle(e).transform, o: getComputedStyle(e).opacity, bg: getComputedStyle(e).background.slice(0, 200) }; return { content: g(m), bg: g(bg), items: [...document.querySelectorAll('.main-menu > .item, .main-menu .item')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 80)) }; });
  writeFileSync(`${out}/menu-state-${tag}.json`, JSON.stringify(menuState, null, 2));
  // open first submenu
  const sub = p.locator('.main-menu .item').first();
  if (tag === 'd') await sub.hover().catch(()=>{}); else await sub.locator('button,.title').first().click().catch(()=>{});
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}/menu-${tag}-2-sub.png` });
  const second = p.locator('.main-menu .item').nth(2);
  if (tag === 'd') await second.hover().catch(()=>{}); else await second.locator('button,.title').first().click().catch(()=>{});
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}/menu-${tag}-3-sub2.png` });
  await p.close();
}
await b.close();
