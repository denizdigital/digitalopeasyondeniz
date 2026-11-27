// The Operator bubble: desktop hover/focus/click, phone 5 s visible timer (once per visit, paused off screen), tap.
// node scripts/operator-test.mjs <base> [path]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4173', path = process.argv[3] ?? '/hizmetler/software';
const b = await chromium.launch({ channel: 'chrome' });
let fail = 0; const ok = (c, m) => { console.log(c ? '  ✓' : '  ✖', m); if (!c) fail++; };
const flipped = p => p.locator('.operator-quote').getAttribute('data-flipped').then(v => v === 'true');

console.log('desktop 1440');
let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = []; p.on('pageerror', e => errors.push(e.message));
await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1500);
const q = p.locator('.operator-quote'); await q.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
const h0 = (await q.boundingBox()).height;
await q.hover(); await p.waitForTimeout(500); ok(await flipped(p), 'hover shows the second message');
ok(Math.abs((await q.boundingBox()).height - h0) < 1, 'bubble height does not jump');
await p.mouse.move(5, 5); await p.waitForTimeout(600); ok(!(await flipped(p)), 'leaving returns to the first message');
await q.hover(); await p.mouse.move(5, 5); await p.waitForTimeout(600); ok(!(await flipped(p)), 'a quick pass does not leave it flipped');
await p.keyboard.press('Tab'); await q.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok(await flipped(p), 'keyboard Enter toggles');
await p.goto(base + '/'); await p.waitForTimeout(800); ok(errors.length === 0, 'leaving the page: no errors ' + errors.join(' | '));
await p.close();

console.log('phone 390');
p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(6500);
ok(!(await flipped(p)), 'no switch while the bubble has not been seen (timer does not start at page load)');
await p.locator('.operator-quote').scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
ok(!(await flipped(p)), 'still the first message after 2.5 s in view');
await p.waitForTimeout(3200); ok(await flipped(p), 'second message after ~5 s in view');
await p.waitForTimeout(5500); ok(await flipped(p), 'no further cycling (one switch per visit)');
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); ok(!(await flipped(p)), 'leaving the view resets for the next visit');
await p.locator('.operator-quote').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
await p.locator('.operator-quote').tap(); await p.waitForTimeout(300); ok(await flipped(p), 'tap switches by hand');
await p.waitForTimeout(5000); ok(await flipped(p), 'after a tap the timer does not override the choice');
await p.close();
await b.close();
console.log(fail ? fail + ' failures' : 'all passed'); process.exitCode = fail ? 1 : 0;
