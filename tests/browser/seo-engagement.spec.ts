import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage and shrine content are readable without JavaScript, with unique canonicals and language alternates',async({browser,request})=>{
 const context=await browser.newContext({javaScriptEnabled:false}),page=await context.newPage();await page.goto('/',{waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{level:1,name:'Divine Darshan'})).toBeVisible();await expect(page.locator('canvas')).toHaveCount(0);
 const titles=new Set<string>();for(const id of ['shiva','ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram']){const response=await page.goto('/temple/'+id,{waitUntil:'domcontentloaded'});expect(response?.status()).toBe(200);titles.add(await page.title());await expect(page.locator('h1')).toHaveCount(1);await expect(page.getByRole('heading',{name:'Available devotional activities'})).toBeVisible();await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',`https://darshan.adeshgupta.site/temple/${id}`);await expect(page.locator('link[hreflang="hi"]')).toHaveAttribute('href',`https://darshan.adeshgupta.site/hi/temple/${id}`);await expect(page.locator('img').first()).toHaveAttribute('alt',/Preview of/);}
 expect(titles.size).toBe(8);await page.goto('/hi/temple/ganesh',{waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{level:1,name:'श्री गणेश'})).toBeVisible();await expect(page.locator('main')).toHaveAttribute('lang','hi');await context.close();
 const notFound=await request.get('/not-a-real-shrine');expect(notFound.status()).toBe(404);
});

test('homepage loads no WebGL, GLBs or optional providers before explicit entry or consent',async({page})=>{
 const requests:string[]=[],errors:string[]=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.waitForTimeout(1200);await expect(page.locator('canvas')).toHaveCount(0);expect(requests.filter(u=>/\.glb|\.wasm|googletagmanager|google-analytics|clarity\.ms|sentry\.io/.test(u))).toEqual([]);
 await page.goto('/preferences');await page.getByRole('button',{name:'Reject optional analytics',exact:true}).click();await expect(page.getByRole('status')).toContainText('preferences have been saved');await page.goto('/about');await page.waitForTimeout(300);expect(requests.filter(u=>/googletagmanager|google-analytics|clarity\.ms|sentry\.io/.test(u))).toEqual([]);expect(errors).toEqual([]);
});

test('favourites stay local, sharing uses the canonical URL, and reminder creation requires an explicit action',async({page})=>{
 await page.goto('/temple/ganesh');const save=page.getByRole('button',{name:'Save shrine',exact:true});await save.click();await expect(page.getByRole('button',{name:'Saved shrine',exact:true})).toHaveAttribute('aria-pressed','true');await page.reload();await expect(page.getByRole('button',{name:'Saved shrine',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async(data:ShareData)=>{(window as Window&{shared?:ShareData}).shared=data;}});});await page.getByRole('button',{name:'Share shrine',exact:true}).click();expect(await page.evaluate(()=>(window as Window&{shared?:ShareData}).shared?.url)).toBe('https://darshan.adeshgupta.site/temple/ganesh');
 await page.goto('/daily-darshan');expect(await page.evaluate(()=>localStorage.getItem('dd-reminder-v1'))).toBeNull();const download=page.waitForEvent('download');await page.getByRole('button',{name:'Create daily calendar reminder',exact:true}).click();expect((await download).suggestedFilename()).toBe('daily-quiet-moment.ics');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('dd-reminder-v1')??'{}').enabled)).toBe(true);
});

test('public pages have no serious accessibility violations on desktop and mobile',async({page})=>{
 for(const path of ['/','/temple/shiva','/hi/temple/ganesh','/preferences','/contact']){await page.goto(path);await page.waitForTimeout(300);const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);}
 await page.setViewportSize({width:320,height:650});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'test-results/seo-mobile-home.png'});
});

test('sitemap, manifest, verification defaults and privacy response headers are correct',async({request})=>{
 const response=await request.get('/');expect(response.headers()['x-powered-by']).toBeUndefined();expect(response.headers()['referrer-policy']).toBe('no-referrer');expect(response.headers()['x-content-type-options']).toBe('nosniff');expect(response.headers()['content-security-policy']).toContain("object-src 'none'");expect(response.headers()['content-security-policy']).not.toContain("'unsafe-eval'");
 const html=await response.text();expect(html).not.toContain('google-site-verification');const xml=await (await request.get('/sitemap.xml')).text();expect((xml.match(/<loc>/g)??[]).length).toBe(44);expect(xml).not.toContain('localhost');const manifest=await (await request.get('/manifest.webmanifest')).json();expect(manifest.icons).toHaveLength(2);
 const progress=await request.get('/api/progress');expect(progress.headers()['set-cookie']).toBeUndefined();expect((await progress.json()).storage).toBe('local');expect((await request.get('/api/analytics-frame')).status()).toBe(404);expect((await request.post('/api/diagnostics',{data:{code:'runtime_error'}})).status()).toBe(404);
});

test('active temple fills the viewport, contains keyboard focus and works with local storage disabled',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled for test');}}));
 await page.goto('/temple/ganesh');const entry=page.getByRole('button',{name:'Enter 3D temple',exact:true});await entry.focus();await page.keyboard.press('Enter');const dialog=page.getByRole('dialog',{name:'Interactive temple',exact:true});await expect(dialog).toBeVisible();await expect(dialog.locator('[data-object]')).toHaveCount(6,{timeout:60000});
 expect(await dialog.evaluate(el=>{const r=el.getBoundingClientRect();return r.x===0&&r.y===0&&r.width===innerWidth&&r.height===innerHeight;})).toBe(true);await expect(page.locator('.shrine-intro')).toHaveAttribute('inert','');
 const client=await page.context().newCDPSession(page),tree=await client.send('Accessibility.getFullAXTree');expect(tree.nodes.filter(node=>!node.ignored&&node.role?.value==='heading'&&node.properties?.some(property=>property.name==='level'&&property.value.value===1))).toHaveLength(0);await client.detach();
 for(let i=0;i<25;i++){await page.keyboard.press('Tab');expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);}
 const result=await new AxeBuilder({page}).include('.experience-live').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await page.getByRole('button',{name:'Back to darshan',exact:true}).click();await expect(dialog).toHaveCount(0);await expect(page.getByRole('heading',{level:1,name:'Shri Ganesh',exact:true})).toBeVisible();await expect(entry).toBeFocused();expect(errors).toEqual([]);
});
