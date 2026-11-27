import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:5186';
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
try {
  for (const [width, height, route] of [[390,844,'brand'],[1440,900,'brand'],[360,780,'creative'],[768,1024,'software']]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 800, hasTouch: width < 800 });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}/hizmetler/${route}`, { waitUntil: 'networkidle' });
    const block = page.locator('.operator-closing');
    await block.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page.evaluate(() => { window.ScrollTrigger?.refresh(); const e = document.querySelector('.operator-closing'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 24); });
    await page.waitForTimeout(900);
    await block.screenshot({ path: `outputs/operator-2026-11-24/${route}-${width}.png` });
    const button = page.locator('.operator-quote');
    await button.click();
    await page.waitForTimeout(300);
    const opened = await button.getAttribute('aria-pressed');
    await button.focus();
    await page.keyboard.press('Enter');
    const closed = await button.getAttribute('aria-pressed');
    const state = await page.evaluate(() => {
      const img = document.querySelector('.operator-portrait');
      const canvas = document.createElement('canvas'); canvas.width = 2; canvas.height = 2;
      const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0);
      return { title: document.querySelector('.operator-signature').textContent, imageLoaded: img.naturalWidth > 0, alphaCorner: ctx.getImageData(0,0,1,1).data[3], overflow: document.documentElement.scrollWidth - innerWidth, href: document.querySelector('.operator-cta').getAttribute('href'), oldLabel: /Sanat Yönetmeninin|Art Director/.test(document.body.innerText) };
    });
    results.push({ width, route, opened, closed, ...state, errors });
    await page.close();
  }
  console.log(JSON.stringify(results));
  writeFileSync('outputs/operator-2026-11-24/checks.json', JSON.stringify(results, null, 2));
} finally { await browser.close(); }
