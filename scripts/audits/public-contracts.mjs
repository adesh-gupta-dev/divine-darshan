import {chromium} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';

const baseline=process.argv[2]??'.tmp/architecture/build-caches/.next-production/server/app';
const origin=process.argv[3]??'http://localhost:3000';
const english=['/','/temple','/guides','/about','/help','/privacy','/terms','/cookies','/contact','/festivals','/daily-darshan',...['shiva','ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram'].map(id=>'/temple/'+id),...['virtual-pooja','pooja-samagri','mantra-and-aarti'].map(slug=>'/guides/'+slug)];
const urls=[...english,...english.map(url=>'/hi'+(url==='/'?'':url))],results=[];
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const context=await browser.newContext({javaScriptEnabled:false}),page=await context.newPage();
 await page.route('**/*',route=>route.abort());
 const inspect=async html=>{await page.setContent(html,{waitUntil:'domcontentloaded'});return page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name="description"]')?.getAttribute('content'),canonical:document.querySelector('link[rel="canonical"]')?.getAttribute('href'),text:document.querySelector('main')?.textContent?.replace(/\s+/g,' ').trim(),links:Array.from(document.querySelectorAll('main a')).map(link=>link.getAttribute('href')),headings:Array.from(document.querySelectorAll('main h1,main h2,main h3')).map(node=>({level:node.tagName,text:node.textContent})),schemas:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(node=>JSON.parse(node.textContent??'null'))}));};
 for(const url of urls){
  const old=await readFile(path.join(baseline,url==='/'?'index.html':url.slice(1)+'.html'),'utf8');
  const response=await fetch(origin+url),current=await response.text();
  const before=await inspect(old),after=await inspect(current),changed=Object.keys(before).filter(key=>JSON.stringify(before[key])!==JSON.stringify(after[key]));
  results.push({path:url,status:response.status,changed});
 }
}finally{await browser.close();}
await mkdir('reports',{recursive:true});await writeFile('reports/public-contracts.json',JSON.stringify(results,null,2)+'\n');
const failures=results.filter(result=>result.status!==200||result.changed.length);console.log(JSON.stringify({compared:results.length,unchanged:results.length-failures.length,failures},null,2));if(failures.length)process.exitCode=1;
