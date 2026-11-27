import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
// node scripts/check-opening-growth.mjs [base] [out.json] — opening timeline state forward/back, growth layout (27.11: pile, no folder).
const base = process.argv[2] ?? 'http://127.0.0.1:4173', out = process.argv[3] ?? 'outputs/release-2026-11-27/opening-growth.json';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] });
const report = [];
try {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 800, hasTouch: width < 800 });
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('.stage')?.dataset.phase === 'settled', { timeout: 20000 });
    const info = await page.evaluate(() => {
      const root = document.querySelector('.growth-screen');
      const card = root.querySelector('.concept-card');
      const pile = root.querySelector('.growth-pile');
      const stage = root.querySelector('.growth-title-stage');
      const opening = window.ScrollTrigger.getAll().find(t => t.trigger?.classList.contains('experience'));
      return { layout: root.dataset.layout, growthTimeline: window.ScrollTrigger.getAll().some(t => t.trigger === root), cardHeight: card.offsetHeight, folder: Boolean(root.querySelector('.growth-folder, .growth-folder-back')), pileTop: pile?.offsetTop, cardTop: card.offsetTop, stageHeight: stage.clientHeight, opening: opening && { start: opening.start, end: opening.end } };
    });
    info.samples = [];
    if (info.opening) for (const progress of [0, .5, 1, .5, 0]) {
      await page.evaluate(y => scrollTo(0, y), info.opening.start + progress * (info.opening.end - info.opening.start));
      await page.waitForTimeout(1200);
      info.samples.push(await page.evaluate(() => {
        const t = window.ScrollTrigger.getAll().find(t => t.trigger?.classList.contains('experience'));
        const targets = t.animation.getChildren(true, true, false).flatMap(a => a.targets());
        const state = targets.find(o => 'turn' in o && 'opening' in o);
        const style = getComputedStyle(document.querySelector('.stage'));
        return { progress: t.progress, turn: state?.turn, opening: state?.opening, presentation: state?.presentation, finale: state?.finale, cssProgress: style.getPropertyValue('--progress'), blackout: style.getPropertyValue('--scene-blackout') };
      }));
    }
    report.push({ width, height, ...info });
    await page.close();
  }
  writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally { await browser.close(); }
