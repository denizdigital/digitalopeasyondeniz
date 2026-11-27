// Screenshot helper: node scripts/shoot.mjs <base> <outDir> <w>x<h> <path> [scrollFractions comma] [reduce]
import { chromium } from '@playwright/test';
const [base, out, size, path, fr = '0', reduce] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu'] });
const mobile = w < 800;
const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: reduce ? 'reduce' : 'no-preference' });
const errors = [];
p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const tag = path.replace(/\W+/g, '_') + '-' + w;
for (const f of fr.split(',').map(Number)) {
  const y = f > 1 ? f : Math.round(H * f);
  await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(1100);
  await p.screenshot({ path: `${out}/${tag}-${String(f).replace('.', '')}.png` });
}
const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(JSON.stringify({ path, w, H, overflowX: over, errors: errors.slice(0, 5) }));
await b.close();
