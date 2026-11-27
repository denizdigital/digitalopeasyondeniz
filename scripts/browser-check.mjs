import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await mkdir('outputs', { recursive: true });
const report = { browser: browser.version(), checks: [], errors: [] };
const sizes = process.env.QUICK ? [[390,844],[1440,900]] : [[390,844],[1440,900],[320,700],[375,812],[430,932],[768,1024]];
const snapshot = page => page.evaluate(() => window.__DDO_DEV__);
async function touchDrag(page, from, to, x) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
  for(let i=1;i<=8;i++) { await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:from+(to-from)*i/8}]}); await page.waitForTimeout(20); }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
}
try {
  for (const [width,height] of sizes) {
    const mobile=width<768;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
    await page.goto('http://127.0.0.1:5173', { waitUntil: 'domcontentloaded' });
    await page.locator('.intro-lockup img').evaluate(img=>img.decode());
    if(width===390||width===1440) await page.screenshot({path:`outputs/m2-${mobile?'mobile':'desktop'}-logo.png`});
    await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='settled');
    await page.waitForTimeout(150);
    const closed=await snapshot(page);
    assert.equal(closed.arrival,1);assert.equal(closed.opening,0);assert.equal(closed.segments.length,9);
    if(width===390||width===1440) await page.screenshot({path:`outputs/m2-${mobile?'mobile':'desktop'}-closed.png`});
    if(mobile) await touchDrag(page,height*.63,height*.55,width/2);
    else await page.mouse.wheel(0,40);
    await page.waitForFunction(()=>window.__DDO_DEV__?.opening>0.0001);
    await page.waitForTimeout(350);
    const first=await snapshot(page);
    assert.ok(first.segments.every(segment=>Math.hypot(...segment.offset)>0),'First input must move every shell');
    assert.deepEqual(first.camera,closed.camera);assert.deepEqual(first.assemblyScale,[1,1,1]);
    report.checks.push({viewport:`${width}x${height}`,input:mobile?'native Chrome touch gesture':'mouse wheel 40px',firstScrollOpening:first.opening,allNineMoved:true,fixedCamera:true});
    await page.evaluate(()=>window.scrollTo(0,(document.querySelector('.experience').offsetHeight-innerHeight)*(.8/8.08)));
    await page.waitForTimeout(500);
    if(width===390||width===1440)await page.screenshot({path:`outputs/m2-${mobile?'mobile':'desktop'}-half.png`});
    await page.evaluate(()=>window.scrollTo(0,(document.querySelector('.experience').offsetHeight-innerHeight)*(1.6/8.08)));
    await page.waitForFunction(()=>window.__DDO_DEV__?.opening>.999);
    const opened=await snapshot(page);
    assert.deepEqual(opened.camera,closed.camera);assert.deepEqual(opened.assemblyScale,[1,1,1]);
    assert.deepEqual(opened.segments.map(s=>s.id),closed.segments.map(s=>s.id));
    assert.ok(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
    if(width===390||width===1440)await page.screenshot({path:`outputs/m2-${mobile?'mobile':'desktop'}-open.png`});
    if(mobile)await touchDrag(page,height*.45,height*.67,width/2);else await page.mouse.wheel(0,-180);
    await page.waitForFunction(()=>window.__DDO_DEV__?.opening<.99);
    report.checks.push({viewport:`${width}x${height}`,nativeReverse:true,noHorizontalOverflow:true,segmentIdentityPreserved:true});
    await page.evaluate(()=>window.scrollTo(0,0));await page.waitForFunction(()=>window.__DDO_DEV__?.opening===0);
    const returned=await snapshot(page);
    assert.deepEqual(returned.segments,closed.segments);assert.deepEqual(returned.camera,closed.camera);
    await page.getByRole('button',{name:'Girişi atla'}).click();
    assert.ok(await page.locator('#ddo').evaluate(el=>el===document.activeElement));
    report.checks.push({viewport:`${width}x${height}`,exactReassembly:true,skipFocus:true});
    await page.close();
  }
  for(const mode of ['reduced-motion','no-webgl']) {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:mode==='reduced-motion'?'reduce':'no-preference'});
    if(mode==='no-webgl')await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type.includes('webgl'))return null;return original.call(this,type,...args);};});
    await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
    assert.ok(await page.locator('.static-sphere').isVisible());report.checks.push({mode,fallback:true});await page.close();
  }
  const early=await browser.newPage({viewport:{width:390,height:844}});
  await early.goto('http://127.0.0.1:5173',{waitUntil:'domcontentloaded'});
  await early.mouse.wheel(0,45);
  await early.waitForFunction(()=>window.__DDO_DEV__?.arrival===1&&window.__DDO_DEV__?.opening>0);
  report.checks.push({earlyScroll:true,gesturePreserved:true});await early.close();
} finally { await writeFile(process.env.QUICK?'outputs/m2-browser-quick-report.json':'outputs/m2-browser-report.json',JSON.stringify(report,null,2));await browser.close(); }
assert.deepEqual(report.errors,[]);
console.log(`PASS: ${report.checks.length} checks, real touch/wheel input, no console/page errors.`);
