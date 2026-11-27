// Format/size optimization only; generated artwork is not retouched or recomposed.
import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
await mkdir('public/worlds',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try {const page=await browser.newPage();for(const name of ['drone','camera','product']){
  const bytes=await readFile(`work/m3-originals/${name}.png`);
  const encoded=await page.evaluate(async data=>{const img=new Image();img.src=data;await img.decode();const c=document.createElement('canvas');c.width=c.height=960;c.getContext('2d').drawImage(img,0,0,960,960);return c.toDataURL('image/webp',.86).split(',')[1];},`data:image/png;base64,${bytes.toString('base64')}`);
  await writeFile(`public/worlds/${name}.webp`,Buffer.from(encoded,'base64'));console.log(`${name}: ${Buffer.from(encoded,'base64').length} bytes`);
}}finally{await browser.close();}
