import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:5186';
const out = 'outputs/visuals-2026-11-24';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768 });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}/hizmetler/seo-geo`, { waitUntil: 'networkidle' });
    await page.locator('#boot').waitFor({ state: 'detached', timeout: 10000 });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${out}/seo-hero-${width}.png` });
    console.log(JSON.stringify({ width, errors, ...await page.evaluate(() => {
      const img = document.querySelector('.seo-object img');
      return { overflow: document.documentElement.scrollWidth - innerWidth, image: img.currentSrc, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, heading: document.querySelector('h1').getBoundingClientRect().toJSON() };
    }) }));
    await page.close();
  }
} finally { await browser.close(); }
