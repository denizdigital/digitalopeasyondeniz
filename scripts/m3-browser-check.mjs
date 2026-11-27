import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const ids=['meta','ads','software','drone','creative','seo','commerce','automation','brand'];
const report={browser:browser.version(),checks:[],errors:[]};
await mkdir('outputs',{recursive:true});
const sizes=process.env.QUICK?[[390,844],[1440,900]]:[[390,844],[1440,900],[320,700],[375,812],[430,932],[768,1024]];
async function textureHash(page,remember=false){return page.evaluate(remember=>{const c=window.__DDO_TEXTURE_CANVAS__;const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;if(remember)window.__DDO_REFERENCE_PIXELS__=data;let hash=2166136261;for(let i=0;i<data.length;i+=32)hash=Math.imul(hash^data[i],16777619);return hash>>>0;},remember);}
async function seek(page,index,phase=.82){
  await page.evaluate(({index,phase})=>{const el=document.querySelector('.experience');window.scrollTo(0,(el.offsetHeight-innerHeight)*((1.6+(index+phase)*.72)/8.08));},{index,phase});
  await page.waitForTimeout(420);
}
try{
  for(const [width,height] of sizes){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<768,hasTouch:width<768});
    page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
    await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});await page.waitForFunction(()=>document.querySelector('.stage').dataset.phase==='settled');
    const camera=await page.evaluate(()=>window.__DDO_DEV__.camera);
    for(let index=0;index<9;index++){
      await seek(page,index);
      await page.waitForFunction(id=>window.__DDO_WORLDS__?.[id]?.visible,ids[index]);
      const state=await page.evaluate(id=>({surface:window.__DDO_WORLDS__[id],visible:Object.values(window.__DDO_WORLDS__).filter(w=>w.visible).map(w=>w.id),camera:window.__DDO_DEV__.camera,scale:window.__DDO_DEV__.assemblyScale,opening:window.__DDO_DEV__.opening,overflow:document.documentElement.scrollWidth>innerWidth,copy:document.querySelector('.world-copy').getBoundingClientRect().toJSON()}),ids[index]);
      assert.equal(state.surface.parent,`service-segment-${ids[index]}`);assert.deepEqual(state.visible,[ids[index]]);assert.deepEqual(state.camera,camera);assert.deepEqual(state.scale,[1,1,1]);assert.equal(state.opening,1);assert.equal(state.overflow,false);assert.ok(state.surface.widthPx>=264);
      const b=state.surface.bounds,c=state.copy;
      assert.ok(b.x>=0&&b.y>=70&&b.x+b.width<=width&&b.y+b.height<=height,'3D surface must fit viewport');
      assert.ok(!(b.x<c.right&&b.x+b.width>c.left&&b.y<c.bottom&&b.y+b.height>c.top),'Semantic caption must not overlap the 3D surface');
      if(width===390||width===1440)await page.screenshot({path:`outputs/m3-${width===390?'mobile':'desktop'}-${String(index+1).padStart(2,'0')}-${ids[index]}.png`});
      if(width===390){
        const endHash=await textureHash(page,true);
        const encoded=await page.evaluate(()=>window.__DDO_TEXTURE_CANVAS__.toDataURL('image/png').split(',')[1]);
        await writeFile(`outputs/m3-world-${String(index+1).padStart(2,'0')}-${ids[index]}.png`,Buffer.from(encoded,'base64'));
        await seek(page,index,.19);assert.notEqual(await textureHash(page),endHash,`${ids[index]} must have a meaningful changing visual`);
        await seek(page,index,.82);
        // Chrome can switch Canvas2D from GPU to CPU after readback. Allow subpixel raster differences,
        // while physical transforms are still tested exactly below.
        const difference=await page.evaluate(()=>{const c=window.__DDO_TEXTURE_CANVAS__,a=window.__DDO_REFERENCE_PIXELS__,b=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let sum=0,count=0,large=0;for(let i=0;i<b.length;i++){if(i%4===3)continue;const d=Math.abs(b[i]-a[i]);sum+=d;count++;if(d>8)large++;}return {mean:sum/count,large:large/count};});
        assert.ok(difference.mean<1&&difference.large<.005,`${ids[index]} visual reverse drift: ${JSON.stringify(difference)}`);
      }
      report.checks.push({viewport:`${width}x${height}`,service:ids[index],correctParent:true,oneReadableSurface:true,widthPx:state.surface.widthPx,fixedCamera:true,noOverflow:true,noCaptionOverlap:true,reversibleMicroMotion:width===390?true:'verified at 390px'});
    }
    // Revisit non-adjacent disciplines and compare physical mount / camera transforms.
    await seek(page,3,.68);const before=await page.evaluate(()=>window.__DDO_WORLDS__.drone);
    await seek(page,7,.68);await seek(page,3,.68);const after=await page.evaluate(()=>window.__DDO_WORLDS__.drone);
    assert.deepEqual(after.panel,before.panel);assert.deepEqual(after.source,before.source);
    await page.evaluate(()=>window.scrollTo(0,0));await page.waitForFunction(()=>window.__DDO_DEV__.opening===0);
    assert.equal(await page.evaluate(()=>Object.values(window.__DDO_WORLDS__).some(w=>w.visible)),false);
    report.checks.push({viewport:`${width}x${height}`,reverseMountStable:true,noDetachedSurfaces:true});await page.close();
  }
  const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await reduced.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
  assert.equal(await reduced.locator('.static-world').count(),9);
  for(let i=0;i<9;i++){await reduced.locator('.static-world').nth(i).scrollIntoViewIfNeeded();await reduced.waitForTimeout(80);}
  report.checks.push({reducedMotion:true,nineStaticVisuals:true});await reduced.close();
}finally{await writeFile('outputs/m3-browser-report.json',JSON.stringify(report,null,2));await browser.close();}
assert.deepEqual(report.errors,[]);console.log(`PASS: ${report.checks.length} M3 checks; zero console/page errors.`);
