import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
await page.addInitScript(()=>{window.__draws=0;window.__gl=null;for(const method of ['drawArrays','drawElements']){const original=WebGL2RenderingContext.prototype[method];WebGL2RenderingContext.prototype[method]=function(...args){window.__draws++;window.__gl=this;return original.apply(this,args);};}});
try{
  await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='settled');
  const frames=await page.evaluate(()=>new Promise(resolve=>{const intervals=[];const start=performance.now();let last=start;const end=document.querySelector('.experience').offsetHeight-innerHeight;function frame(now){intervals.push(now-last);last=now;const t=Math.min(1,(now-start)/6000);window.scrollTo(0,end*(1.6+6.48*t)/8.08);if(t<1)requestAnimationFrame(frame);else resolve(intervals);}requestAnimationFrame(frame);}));
  await page.waitForTimeout(600);const before=await page.evaluate(()=>window.__draws);await page.waitForTimeout(900);
  const stats=await page.evaluate(()=>{const gl=window.__gl,ext=gl.getExtension('WEBGL_debug_renderer_info');return{drawCalls:window.__draws,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',activeSurfaces:Object.values(window.__DDO_WORLDS__).filter(w=>w.visible).length,textureSize:[window.__DDO_TEXTURE_CANVAS__.width,window.__DDO_TEXTURE_CANVAS__.height]};});
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(600);const offBefore=await page.evaluate(()=>window.__draws);await page.waitForTimeout(600);const offscreenDraws=await page.evaluate(()=>window.__draws)-offBefore;
  await page.evaluate(()=>window.__gl.getExtension('WEBGL_lose_context').loseContext());await page.waitForTimeout(300);const fallback=await page.locator('.static-world').count()===9;
  const sorted=frames.filter(n=>n>0).sort((a,b)=>a-b);const result={browser:browser.version(),environment:'Windows headless Chrome, Intel GPU; not physical phone',viewport:'390x844',scenario:'all nine service worlds over six seconds',frames:sorted.length,meanMs:sorted.reduce((a,b)=>a+b,0)/sorted.length,medianMs:sorted[Math.floor(sorted.length*.5)],p95Ms:sorted[Math.floor(sorted.length*.95)],maxMs:Math.max(...sorted),framesOver33ms:sorted.filter(n=>n>33).length,idleDrawCalls:stats.drawCalls-before,offscreenDraws,contextLossNineWorlds:fallback,...stats};
  await writeFile('outputs/m3-performance-report.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
  if(result.idleDrawCalls||offscreenDraws||!fallback)throw new Error('Lifecycle/performance regression');
}finally{await browser.close();}
