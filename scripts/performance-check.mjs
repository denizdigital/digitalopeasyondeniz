import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
await page.addInitScript(()=>{
  window.__draws=0;window.__gl=null;
  for(const method of ['drawArrays','drawElements']) {
    const original=WebGL2RenderingContext.prototype[method];
    WebGL2RenderingContext.prototype[method]=function(...args){window.__draws++;window.__gl=this;return original.apply(this,args);};
  }
});
try{
  await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='settled');await page.waitForTimeout(500);
  const frames=await page.evaluate(()=>new Promise(resolve=>{
    const times=[];const start=performance.now();let last=start;
    function frame(time){times.push(time-last);last=time;window.scrollTo(0,Math.min(1,(time-start)/3500)*(document.querySelector('.experience').offsetHeight-innerHeight));if(time-start<3500)requestAnimationFrame(frame);else resolve(times);}
    requestAnimationFrame(frame);
  }));
  await page.waitForTimeout(1300);
  const idleStart=await page.evaluate(()=>window.__draws);await page.waitForTimeout(800);
  const stats=await page.evaluate(()=>{
    const gl=window.__gl;const ext=gl?.getExtension('WEBGL_debug_renderer_info');
    return {drawCalls:window.__draws,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',canvas:{width:gl?.canvas.width,height:gl?.canvas.height}};
  });
  await page.setViewportSize({width:844,height:390});await page.waitForTimeout(800);
  const landscapeOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);
  await page.evaluate(()=>window.__gl.getExtension('WEBGL_lose_context').loseContext());
  await page.waitForTimeout(500);
  const contextLossFallback=await page.locator('.static-sphere').isVisible();
  const sorted=frames.filter(t=>t>0).sort((a,b)=>a-b);
  const result={browser:browser.version(),viewport:'390x844',environment:'Headless Chrome on this Windows host, not physical phone hardware',rafMedianMs:sorted[Math.floor(sorted.length*.5)],rafP95Ms:sorted[Math.floor(sorted.length*.95)],rafMaxMs:Math.max(...sorted),rafMeanMs:sorted.reduce((sum,n)=>sum+n,0)/sorted.length,framesOver33ms:sorted.filter(n=>n>33).length,framesSampled:frames.length,idleDrawCalls:stats.drawCalls-idleStart,landscapeOverflow,contextLossFallback,...stats};
  await writeFile('outputs/m2-performance-report.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
  if(result.idleDrawCalls!==0||landscapeOverflow||!contextLossFallback)throw new Error('Performance/lifecycle check failed');
}finally{await browser.close();}
