// Opens the DDO menu, its services level and a category; saves frames. node scripts/menu-check.mjs <base> <outDir>
import { chromium } from '@playwright/test';
const [base, out] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const m = w < 800;
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/referanslar', { waitUntil: 'networkidle' });
  const tap = async sel => m ? p.locator(sel).first().tap() : p.locator(sel).first().click();
  await tap('.site-menu-toggle'); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/menu-${w}-a-opening.png` });
  await p.waitForTimeout(800); await p.screenshot({ path: `${out}/menu-${w}-b-open.png` });
  const sheet = await p.evaluate(() => getComputedStyle(document.querySelector('.site-menu-sheet')).transform);
  await tap('.menu-title[aria-controls="menu-services"]'); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/menu-${w}-c-services.png` });
  await tap('.menu-group-title'); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/menu-${w}-d-group.png` });
  const links = await p.evaluate(() => [...document.querySelectorAll('.menu-group[data-open=true] .menu-group-items a')].map(a => [a.textContent, getComputedStyle(a).opacity]));
  await tap('.site-menu-close'); await p.waitForTimeout(500); const lvl = await p.evaluate(() => document.querySelector('#site-menu').dataset.level);
  await tap('.site-menu-close'); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/menu-${w}-e-closing.png` });
  await p.waitForTimeout(600);
  const closed = await p.evaluate(() => !document.querySelector('#site-menu').open && getComputedStyle(document.documentElement).overflow);
  // Second open after close must animate again, and a service link must navigate.
  await tap('.site-menu-toggle'); await p.waitForTimeout(900);
  await tap('.menu-title[aria-controls="menu-services"]'); await p.waitForTimeout(500);
  await tap('.menu-group-title'); await p.waitForTimeout(600);
  await tap('.menu-group[data-open=true] .menu-group-items a'); await p.waitForURL(/hizmetler/, { timeout: 8000 }).catch(() => {});
  console.log(JSON.stringify({ w, sheetOpen: sheet, links, afterBack: lvl, closedOverflow: closed, navigated: p.url(), errors }));
  await p.close();
}
await b.close();
