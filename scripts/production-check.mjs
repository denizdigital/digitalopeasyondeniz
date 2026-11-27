import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try{
  for(const reduced of [false,true]){
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:reduced?'reduce':'no-preference'});
    const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',request=>requests.push(request.url()));
    await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});
    await page.waitForTimeout(1000);
    if(reduced){if(!await page.locator('.static-sphere').isVisible())throw new Error('Production fallback failed');if(requests.some(url=>url.includes('three-engine')))throw new Error('Fallback fetched WebGL engine');}
    else{await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='settled');await page.getByRole('button',{name:'04 Ayrışma',exact:true}).click();await page.waitForTimeout(1500);if(await page.locator('.stage').getAttribute('data-scene')!=='04')throw new Error('Production timeline failed');if(!await page.locator('canvas').isVisible())throw new Error('Production canvas absent');}
    if(errors.length)throw new Error(errors.join('\n'));
    results.push({reducedMotion:reduced,passed:true,threeLoaded:requests.some(url=>url.includes('three-engine')),pageErrors:errors});await page.close();
  }
  await writeFile('outputs/m2-production-report.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
