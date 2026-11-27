// Motion audit: for each page and viewport, every ScrollTrigger is sampled at start, middle, end and back to middle/start.
// A trigger passes when its animation targets' visual state changes between start and end and returns on the way back.
// node scripts/motion-audit.mjs <base> <out.json> [w x h ...] [--reduce]
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const args = process.argv.slice(2);
const [base, outFile] = args;
const reduce = args.includes('--reduce');
const sizes = args.slice(2).filter(a => /^\d+x\d+$/.test(a)).map(s => s.split('x').map(Number));
const only = args.find(a => a.startsWith('--only='))?.slice(7).split(',');
const allPages = ['/', '/hizmetler/sosyal-medya-reklamlari', '/hizmetler/ads', '/hizmetler/software', '/hizmetler/drone', '/hizmetler/creative', '/hizmetler/seo-geo', '/hizmetler/commerce',
  '/hizmetler/automation', '/hizmetler/brand', '/hizmetler/sosyal-medya-yonetimi', '/referanslar', '/referanslar/nobetci-kepenk', '/referanslar/eva-iklimlendirme',
  '/blog', '/blog/reklamdan-sayfaya', '/blog/google-ads-gecersiz-tiklama-ve-supheli-trafik', '/ddo-originals', '/ddo-originals/isik-ve-yuzey', '/hakkimizda', '/iletisim'];
const pages = only ?? allPages;
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] });
const report = [];
for (const [w, h] of sizes) {
  const m = w < 800;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  for (const path of pages) {
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message)); p.on('console', x => x.type() === 'error' && errors.push(x.text().slice(0, 160)));
    p.on('requestfailed', r => errors.push('failed ' + r.url().replace(base, '')));
    p.on('response', r => r.status() >= 400 && errors.push(r.status() + ' ' + r.url().replace(base, '')));
    await p.goto(base + path, { waitUntil: 'load' }); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1200);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    // Walk the page once so lazy content loads and refreshes run.
    for (let y = 0; y < H; y += Math.round(h * .8)) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    const triggers = await p.evaluate(() => (window.ScrollTrigger?.getAll() ?? []).map((t, i) => ({ i, start: Math.round(t.start), end: Math.round(t.end), pin: !!t.pin, scrub: !!t.vars.scrub, lag: t.vars.scrub === true ? 0 : +t.vars.scrub || 0, once: !!t.vars.once,
      trigger: (t.trigger?.className?.baseVal ?? t.trigger?.className ?? '').toString().split(' ').slice(0, 2).join('.') })));
    const sample = i => p.evaluate(i => {
      const t = window.ScrollTrigger.getAll()[i]; if (!t) return null;
      const a = t.animation; const kids = a?.getChildren ? a.getChildren(true, true, false) : a ? [a] : [];
      const els = [...new Set(kids.flatMap(k => k.targets?.() ?? []))].filter(e => e instanceof Element).slice(0, 6);
      return els.map(e => { const s = getComputedStyle(e); return [s.transform, s.opacity, s.backgroundSize, s.clipPath, s.maxWidth, s.getPropertyValue('--position'), s.getPropertyValue('--percent'), s.getPropertyValue('--rank'), s.getPropertyValue('--fill'), s.getPropertyValue('--on'), s.getPropertyValue('--veil'), s.filter, s.width].join('|'); }).join(' ; ') + ' #' + t.progress.toFixed(2);
    }, i);
    const results = [];
    for (const t of triggers) {
      if (!t.scrub || t.end <= t.start) { results.push({ ...t, kind: t.once ? 'once' : 'toggle' }); continue; }
      const at = async f => { await p.evaluate(y => scrollTo(0, y), t.start + (t.end - t.start) * f); await p.waitForTimeout(600 + t.lag * 1400); return sample(t.i); };
      const s0 = await at(0), s5 = await at(.5), s1 = await at(1), b5 = await at(.5), b0 = await at(0);
      const strip = s => (s ?? '').replace(/ #.*$/, '');
      results.push({ ...t, moved: strip(s0) !== strip(s1), midMoved: strip(s0) !== strip(s5), reversed: strip(b0) === strip(s0), screens: +((t.end - t.start) / h).toFixed(2) });
    }
    const layout = await p.evaluate(() => ({ overflowX: document.documentElement.scrollWidth - innerWidth,
      brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map(i => i.getAttribute('src')).slice(0, 5) }));
    report.push({ w, h, path, reduce, triggers: results.length, scrub: results.filter(r => r.scrub).length, failed: results.filter(r => r.scrub && (!r.moved || !r.reversed)), pins: results.filter(r => r.pin).map(r => r.trigger + ':' + r.screens), ...layout, errors: [...new Set(errors)].slice(0, 6) });
    console.log(JSON.stringify(report.at(-1)).slice(0, 600));
    await p.close();
  }
  await ctx.close();
}
writeFileSync(outFile, JSON.stringify(report, null, 1));
await b.close();
