import {chromium} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const vitals=await readFile('node_modules/web-vitals/dist/web-vitals.attribution.iife.js','utf8');
 await context.addInitScript({content:vitals+`;window.__labVitals={};for(const name of ['INP','LCP','CLS'])webVitals['on'+name](m=>{window.__labVitals[name]=m.value;if(name==='INP')window.__labVitals.INPBreakdown={type:m.attribution?.interactionType,inputDelay:m.attribution?.inputDelay,processingDuration:m.attribution?.processingDuration,presentationDelay:m.attribution?.presentationDelay};},{reportAllChanges:true});`});
 const page=await context.newPage(),samples=[];
 await page.goto('http://localhost:3000/temple/ganesh');await page.waitForTimeout(1200);
 await page.getByRole('button',{name:'Save shrine',exact:true}).tap();await page.waitForTimeout(700);
 samples.push({stage:'public shrine / local favourite',...(await page.evaluate(()=>window.__labVitals))});
 await page.getByRole('button',{name:'Enter 3D temple',exact:true}).tap();await page.locator('[data-object="diya"]').waitFor({timeout:60000});await page.waitForTimeout(1200);
 samples.push({stage:'3D entry',...(await page.evaluate(()=>window.__labVitals))});
 await page.getByRole('button',{name:'Display and audio settings'}).tap();await page.waitForTimeout(700);await page.getByRole('button',{name:'Close settings'}).tap();await page.waitForTimeout(700);
 samples.push({stage:'3D entry and settings',...(await page.evaluate(()=>window.__labVitals))});
 const report={date:new Date().toISOString(),method:'web-vitals v6 with trusted Playwright taps, 390x844 Chrome, unthrottled local production, SwiftShader. Cumulative INP per page, not field p75 or real-device FPS.',samples};
 await mkdir('reports',{recursive:true});await writeFile('reports/interaction-lab.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
 if(samples.some(s=>typeof s.INP!=='number'))throw Error('INP sample unavailable; do not claim the target passed.');
}finally{await browser.close();}
