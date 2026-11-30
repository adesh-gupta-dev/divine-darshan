import {test,expect} from '@playwright/test';
import {enter,screen} from './physical-helpers';
for(const viewport of [{width:320,height:650},{width:375,height:667},{width:390,height:844}]){
 test(`mobile ${viewport.width}: physical samagri leaves the full sanctum visible`,async({page})=>{
  await page.setViewportSize(viewport);await enter(page);
  await expect(page.locator('.offering-altar,.ritual-grid,.ritual-action,.mobile-ritual-bar')).toHaveCount(0);
  const canvas=await page.locator('canvas').boundingBox();expect(canvas?.width).toBe(viewport.width);expect(canvas?.height).toBe(viewport.height-64);
  for(const p of [[0,1.4,-.45],[0,2.42,-.45]] as [number,number,number][]){const point=await screen(page,p);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,point)).toBe('CANVAS');}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`test-results/physical-layout-${viewport.width}.png`});
  await page.setViewportSize({width:viewport.height,height:viewport.width});await expect(page.locator('canvas')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}
