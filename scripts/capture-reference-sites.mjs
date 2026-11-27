// Captures the public home page of each DDO reference site as WebP: a desktop cover (1440×900),
// a phone frame (390×844 @2x) and a tall desktop strip the laptop hero scrolls through.
// node scripts/capture-reference-sites.mjs [slug…]   → public/references/sites/<slug>/
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const SITES = {
  'nobetci-kepenk': 'https://nobetcikepenk.com/',
  'lumo-puppies': 'https://lumopupies.com/',
  'eva-iklimlendirme': 'https://www.evaiklimlendirme.com/',
  'gokirmak-insaat': 'https://gokirmakinsaat.com/',
  'sessiz-teknoloji': 'https://sessizteknoloji.com/',
  'medcezir-cicekcilik': 'https://medcezircicekcilik.com/',
};
const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const encoder = await browser.newPage();

async function webp(png, width, quality = .82) {
  const data = await encoder.evaluate(async ({ src, width, quality }) => {
    const img = new Image(); img.src = src; await img.decode();
    const w = Math.min(width, img.naturalWidth), h = Math.round(img.naturalHeight * w / img.naturalWidth);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/webp', quality).split(',')[1];
  }, { src: 'data:image/png;base64,' + png.toString('base64'), width, quality });
  return Buffer.from(data, 'base64');
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  // Walk the page once so lazy images and reveal-on-scroll content load before the shot.
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    for (let y = 0; y < Math.min(document.body.scrollHeight, 7000); y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    scrollTo(0, 0); await new Promise(r => setTimeout(r, 900));
  });
}

for (const [slug, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(slug)) continue;
  const dir = `public/references/sites/${slug}`; mkdirSync(dir, { recursive: true });
  try {
    const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await desk.goto(url, { waitUntil: 'load', timeout: 45000 }); await settle(desk);
    writeFileSync(`${dir}/desktop.webp`, await webp(await desk.screenshot(), 1440));
    const height = await desk.evaluate(() => Math.min(document.documentElement.scrollHeight, 5400));
    writeFileSync(`${dir}/scroll.webp`, await webp(await desk.screenshot({ clip: { x: 0, y: 0, width: 1440, height } , fullPage: true }), 1200, .78));
    await desk.close();
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await phone.goto(url, { waitUntil: 'load', timeout: 45000 }); await settle(phone);
    writeFileSync(`${dir}/mobile.webp`, await webp(await phone.screenshot(), 780));
    await phone.close();
    console.log('✓', slug, height);
  } catch (error) { console.log('✖', slug, error.message.split('\n')[0]); process.exitCode = 1; }
}
await browser.close();
