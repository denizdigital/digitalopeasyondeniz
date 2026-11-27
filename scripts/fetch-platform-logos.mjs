// Reads each platform's own website header and saves the logo file it publishes there (no redrawing).
// Output goes to tmp/logos-raw/ for review; approved files are copied to public/logos/ by hand.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const sites = { shopify: 'https://www.shopify.com/', woocommerce: 'https://woocommerce.com/', ikas: 'https://ikas.com/tr', ideasoft: 'https://www.ideasoft.com.tr/', ticimax: 'https://www.ticimax.com/', tsoft: 'https://www.tsoft.com.tr/' };
mkdirSync('tmp/logos-raw', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const report = {};
for (const [id, url] of Object.entries(sites)) {
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); await page.waitForTimeout(3500);
    const found = await page.evaluate(() => {
      const home = Array.from(document.querySelectorAll('header a, nav a, a')).filter(a => { try { const u = new URL(a.href); return u.pathname === '/' || u.pathname === '/tr' || u.pathname === '/tr/'; } catch { return false; } });
      for (const a of home.slice(0, 6)) {
        const svg = a.querySelector('svg'); const img = a.querySelector('img');
        const r = a.getBoundingClientRect();
        if (r.top > 200 || r.width < 40) continue;
        if (svg) { const c = svg.cloneNode(true); if (!c.getAttribute('xmlns')) c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); return { kind: 'svg', data: c.outerHTML, w: r.width, h: r.height }; }
        if (img) return { kind: 'img', src: img.currentSrc || img.src, w: r.width, h: r.height };
      }
      const img = document.querySelector('header img[src*="logo" i], img[alt*="logo" i], img[class*="logo" i]');
      return img ? { kind: 'img', src: img.currentSrc || img.src } : null;
    });
    if (!found) { report[id] = 'not found'; continue; }
    if (found.kind === 'svg') { writeFileSync(`tmp/logos-raw/${id}.svg`, found.data); report[id] = 'inline svg from ' + url; }
    else {
      const res = await page.request.get(found.src); const type = res.headers()['content-type'] || '';
      const ext = type.includes('svg') ? 'svg' : type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'bin';
      writeFileSync(`tmp/logos-raw/${id}.${ext}`, await res.body()); report[id] = found.src;
    }
  } catch (e) { report[id] = 'error: ' + e.message.split('\n')[0]; }
}
writeFileSync('tmp/logos-raw/report.json', JSON.stringify(report, null, 2));
console.log(report);
await browser.close();
