// Writes a WebP poster (frame at t seconds) and prints duration/size for each clip: node scripts/video-posters.mjs <mp4> <out.webp> [t] ...
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const args = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.setContent('<body></body>');
for (let i = 0; i < args.length; i += 3) {
  const [src, out, t] = [args[i], args[i + 1], Number(args[i + 2] ?? .1)];
  const data = 'data:video/mp4;base64,' + readFileSync(src).toString('base64');
  const r = await p.evaluate(async ({ data, t }) => {
    const v = document.createElement('video'); v.muted = true; v.src = data; v.preload = 'auto';
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('decode')); });
    v.currentTime = Math.min(t, v.duration - .1); await new Promise(ok => { v.onseeked = ok; });
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
    return { webp: c.toDataURL('image/webp', .8).split(',')[1], duration: v.duration, w: v.videoWidth, h: v.videoHeight };
  }, { data, t });
  writeFileSync(out, Buffer.from(r.webp, 'base64'));
  console.log(src, r.duration.toFixed(1) + 's', r.w + 'x' + r.h, '→', out);
}
await b.close();
