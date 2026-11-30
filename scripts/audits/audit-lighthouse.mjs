import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {mkdir,writeFile} from 'node:fs/promises';
const tag=process.argv[2]??'after-mobile',url=process.argv[3]??'http://localhost:3000/';if(!/^[a-z0-9-]+$/.test(tag))throw Error('Invalid report name');
await mkdir('reports',{recursive:true});
const traceWarmup=process.env.LH_ORIGIN_WARMUP==='true';
const chrome=await launch({startingUrl:traceWarmup?url:'about:blank',chromePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',chromeFlags:['--headless=new','--no-first-run','--disable-extensions','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 if(traceWarmup){const {default:puppeteer}=await import('puppeteer-core');const connection=await puppeteer.connect({browserURL:`http://localhost:${chrome.port}`});try{const [page]=await connection.pages();await page.goto(url,{waitUntil:'networkidle0'});}finally{await connection.disconnect();}}
 const desktop=tag.includes('desktop');
 const result=await lighthouse(url,{port:chrome.port,skipAboutBlank:traceWarmup,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},desktop?{extends:'lighthouse:default',settings:{formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1,requestLatencyMs:0,downloadThroughputKbps:0,uploadThroughputKbps:0}}}:undefined);
 if(!result)throw Error('Lighthouse did not return a report');
 await writeFile(`reports/lighthouse-${tag}.json`,result.report[0]);await writeFile(`reports/lighthouse-${tag}.html`,result.report[1]);
 const lhr=result.lhr;if(lhr.runtimeError)throw Error(`Lighthouse did not produce valid measurements: ${lhr.runtimeError.code}. Raw report retained for diagnosis.`);const summary={url,traceWarmup,date:lhr.fetchTime,mode:desktop?'desktop':'simulated mobile',scores:Object.fromEntries(Object.entries(lhr.categories).map(([key,value])=>[key,value.score===null?null:Math.round(value.score*100)])),LCP:lhr.audits['largest-contentful-paint'].numericValue,CLS:lhr.audits['cumulative-layout-shift'].numericValue,TBT:lhr.audits['total-blocking-time'].numericValue,FCP:lhr.audits['first-contentful-paint'].numericValue,transferBytes:lhr.audits['total-byte-weight'].numericValue,failedAudits:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.scoreDisplayMode!=='informative').map(a=>({id:a.id,title:a.title,score:a.score,displayValue:a.displayValue}))};
 await writeFile(`reports/lighthouse-${tag}-summary.json`,JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary,null,2));
}finally{await chrome.kill();}
