// Puts PNG screenshots side by side into one image: node scripts/montage.mjs <out.png> <height> <in.png...>
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const [out, h, ...files] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1800, height: Number(h) + 30 } });
await p.setContent(`<body style="margin:0;background:#222;display:flex;gap:6px;padding:6px;font:11px sans-serif;color:#ccc">${files.map(f => `<figure style="margin:0"><img style="height:${h}px;display:block" src="data:image/png;base64,${readFileSync(f).toString('base64')}"><figcaption>${f.split('/').pop()}</figcaption></figure>`).join('')}</body>`);
await p.screenshot({ path: out, fullPage: true }); await b.close();
