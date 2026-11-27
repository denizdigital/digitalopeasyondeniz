// Renders a labelled contact sheet of public images, to choose existing assets for temporary slots.
import { chromium } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dirs = process.argv.slice(3);
const out = process.argv[2];
const files = dirs.flatMap(d => readdirSync(join('public', d)).filter(f => /\.(webp|png|jpg)$/.test(f)).map(f => join(d, f).replaceAll('\\', '/')));
const cells = files.map(f => `<figure><img src="data:image/${f.endsWith('png') ? 'png' : f.endsWith('jpg') ? 'jpeg' : 'webp'};base64,${readFileSync(join('public', f)).toString('base64')}"><figcaption>${f} · ${Math.round(statSync(join('public', f)).size / 1024)}k</figcaption></figure>`).join('');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1400, height: 800 } });
await page.setContent(`<style>body{margin:0;background:#222;color:#eee;font:12px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:6px}figure{margin:0}img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}figcaption{padding:2px}</style>${cells}`);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(files.length, 'images');
