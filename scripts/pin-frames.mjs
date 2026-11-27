// Screenshots each pinned/scrubbed scene at 15/50/85% of its trigger. node scripts/pin-frames.mjs <base> <outDir> <w>x<h> <path...>
import { chromium } from '@playwright/test';
const [base, out, size, ...paths] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] });
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 });
for (const path of paths) {
  await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const ts = await p.evaluate(() => ScrollTrigger.getAll().filter(t => t.pin).map(t => [t.start, t.end, (t.trigger.className || '').split(' ')[0]]));
  for (const [s, e, name] of ts) for (const f of [.15, .5, .85]) {
    await p.evaluate(y => scrollTo(0, y), s + (e - s) * f); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/pin-${w}-${path.split('/').pop()}-${name}-${f * 100}.png` });
  }
}
await b.close();
