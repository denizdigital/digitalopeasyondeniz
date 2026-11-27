import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
try{
  for(const reduced of [false,true]){
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:reduced?'reduce':'no-preference'});
    const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>requests.push(r.url()));
    await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});
    if(reduced){assert.equal(await page.locator('.static-world').count(),9);assert.ok(!requests.some(url=>url.includes('three-engine')));await page.locator('.static-world').first().scrollIntoViewIfNeeded();await page.waitForTimeout(500);await page.screenshot({path:'outputs/m3-reduced-motion.png'});}
    else{
      await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='settled');
      await page.getByRole('button',{name:'05 Hizmetler',exact:true}).click();await page.waitForSelector('.world-select');
      for(const [index,id] of ['meta','ads','software','drone','creative','seo','commerce','automation','brand'].entries()){
        await page.selectOption('.world-select',String(index));await page.waitForFunction(id=>document.querySelector('.stage').dataset.world===id,id);await page.waitForTimeout(550);
      }
      assert.equal(await page.locator('.canvas-layer canvas').count(),1);
      assert.equal(await page.evaluate(()=>window.__DDO_DEV__),undefined);
      await page.screenshot({path:'outputs/m3-production-mobile.png'});
    }
    assert.deepEqual(errors,[]);results.push({reducedMotion:reduced,nineWorlds:true,threeLoaded:requests.some(url=>url.includes('three-engine')),errors});await page.close();
  }
  await writeFile('outputs/m3-production-report.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
