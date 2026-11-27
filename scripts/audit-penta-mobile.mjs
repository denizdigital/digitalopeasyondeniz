// Read-only reference audit. No account, form submission, or site mutation.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const out = 'outputs/mobile-audit-2026-11-20';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const slug of ['web-tasarim', 'sosyal-medya-reklamlari']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
    await page.goto(`https://www.pentayazilim.com/${slug}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3500);
    const consent = page.getByText('Anladım', { exact: true });
    if (await consent.isVisible()) await consent.click();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 650) {
      await page.evaluate(y => window.scrollTo(0, y), y);
      await page.waitForTimeout(70);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1800);
    const info = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight], reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      triggers: (window.ScrollTrigger?.getAll() ?? []).map(t => ({ trigger: t.trigger.className, start: t.start, end: t.end, pin: !!t.pin, scrub: t.vars.scrub })),
      sliders: [...document.querySelectorAll('.swiper')].map(e => ({ class: e.className, slides: e.swiper?.slides?.length, speed: e.swiper?.params?.speed, effect: e.swiper?.params?.effect, autoplay: e.swiper?.params?.autoplay, touch: e.swiper?.params?.allowTouchMove })),
      media: [...document.querySelectorAll('video')].map(v => ({ autoplay: v.autoplay, paused: v.paused, loop: v.loop })),
    }));
    await page.screenshot({ path: `${out}/${slug}-hero.png` });
    info.samples = [];
    for (let i = 0; i < info.triggers.length; i++) {
      const t = info.triggers[i];
      for (const progress of [0, .5, 1, .5, 0]) {
        await page.evaluate(y => window.scrollTo(0, y), t.start + (t.end - t.start) * progress);
        await page.waitForTimeout(1850);
        info.samples.push(await page.evaluate(i => {
          const trigger = window.ScrollTrigger.getAll()[i];
          const anim = trigger.animation;
          const children = anim?.getChildren ? anim.getChildren(true, true, false) : anim ? [anim] : [];
          return { trigger: i, scroll: scrollY, progress: trigger.progress, targets: children.flatMap(a => a.targets?.() ?? []).map(el => ({ class: el.className, backgroundSize: getComputedStyle(el).backgroundSize, transform: getComputedStyle(el).transform })) };
        }, i));
        if (progress === .5) await page.screenshot({ path: `${out}/${slug}-scroll.png` });
      }
    }
    writeFileSync(`${out}/${slug}-runtime.json`, JSON.stringify(info, null, 2));
    console.log(JSON.stringify({ slug, triggers: info.triggers.length, sliders: info.sliders.length, samples: info.samples }));
    await page.close();
  }
} finally { await browser.close(); }
