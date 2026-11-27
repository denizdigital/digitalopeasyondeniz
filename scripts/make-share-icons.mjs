// Default share image (1200x630) and favicon.ico from the brand files. node scripts/make-share-icons.mjs
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const logo = 'data:image/webp;base64,' + readFileSync('public/brand/ddo-transparent.webp').toString('base64');
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(ellipse at 50% 0%,#2a2c2e 0%,#0B0B0B 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter,Segoe UI,sans-serif;color:#EDEBE6">
<img src="${logo}" style="width:560px;margin-top:-90px">
<div style="position:absolute;top:410px;width:100%;text-align:center;font-size:30px;letter-spacing:.02em;opacity:.82">Reklam · Yazılım · Kreatif · Otomasyon</div></body></html>`);
await p.waitForTimeout(300);
await p.screenshot({ path: 'public/og-default.png' });
// favicon.ico: one 64px PNG entry wrapped in an ICO header
const png = readFileSync('public/favicon-64.png');
const h = Buffer.alloc(22); h.writeUInt16LE(0,0); h.writeUInt16LE(1,2); h.writeUInt16LE(1,4);
h.writeUInt8(64,6); h.writeUInt8(64,7); h.writeUInt16LE(1,10); h.writeUInt16LE(32,12); h.writeUInt32LE(png.length,14); h.writeUInt32LE(22,18);
writeFileSync('public/favicon.ico', Buffer.concat([h, png]));
await b.close();
