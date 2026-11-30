import {test,expect} from '@playwright/test';

test('all painted murtis render desktop and mobile geometry from every side',async({page})=>{
 test.setTimeout(240000);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.setViewportSize({width:1000,height:850});
 const ready=(id:string,lod:string)=>page.waitForResponse(r=>{const u=new URL(r.url());return u.pathname==='/api/murti-preview'&&u.searchParams.get('deity')===id&&u.searchParams.get('lod')===lod&&r.status()===200;});
 const first=ready('ganesh','desktop');await page.goto('/model-review');await first;
 for(const id of ['ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram']){
  if(id!=='ganesh'){const response=ready(id,'desktop');await page.getByLabel('Preview deity').selectOption(id);await response;}
  await page.waitForTimeout(700);
  for(const view of ['front','back','left','right']){
   await page.getByRole('button',{name:view,exact:true}).click();await page.waitForTimeout(220);
   await page.screenshot({path:`test-results/painted-${id}-${view}.png`});
  }
  await page.getByRole('button',{name:'front',exact:true}).click();
  const mobile=ready(id,'mobile');await page.getByLabel('Mobile LOD').check();await mobile;await page.waitForTimeout(650);
  await page.screenshot({path:`test-results/painted-${id}-mobile.png`});
  await page.getByLabel('Mobile LOD').uncheck();
 }
 expect(errors).toEqual([]);
});
