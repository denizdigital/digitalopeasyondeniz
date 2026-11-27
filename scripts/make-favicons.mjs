// Crops the DDO letters from the original brand file (no redrawing) into square icons on the brand black.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';

const logo = 'data:image/jpeg;base64,' + readFileSync('public/brand/ddo-original.jpg').toString('base64');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
for (const [size, file] of [[64, 'public/favicon-64.png'], [180, 'public/apple-touch-icon.png'], [512, 'public/icon-512.png']]) {
  const data = await page.evaluate(async ({ logo, size }) => {
    const img = new Image(); img.src = logo; await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); g.fillStyle = '#0B0B0B'; g.fillRect(0, 0, size, size);
    // Letter block in the 1563px original: x 212–1348, y 612–898.
    const sx = 212, sy = 612, sw = 1136, sh = 286, pad = size * .1, w = size - pad * 2, h = w * sh / sw;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, sw, sh, pad, (size - h) / 2, w, h);
    return c.toDataURL('image/png').split(',')[1];
  }, { logo, size });
  writeFileSync(file, Buffer.from(data, 'base64'));
}
await browser.close();
console.log('favicons written');
