import {test,expect} from '@playwright/test';
import {deities} from '@/features/deities/domain/deities';
import {shrineRituals} from '@/features/pooja/domain/physical-rituals';
import {screen,status,idle} from './physical-helpers';
test('all eight deity cards preserve routing, physical forehead targets and separate offerings',async({page})=>{
 test.setTimeout(180000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('[data-deity]')).toHaveCount(8);
 for(const deity of deities){await page.goto('/temple/'+deity.id+'?enter=1');await expect(page.getByLabel('Choose a shrine')).toHaveValue(deity.id);await expect(page.locator('.worship-heading h2')).toHaveText(deity.greeting);await expect(page.locator('[data-object]')).toHaveCount(deity.offerings.length,{timeout:60000});await expect(status(page)).toHaveAttribute('data-flowers','0');await page.evaluate(()=>document.querySelector('#home')?.scrollIntoView({behavior:'instant',block:'start'}));await page.waitForTimeout(1200);
  const button=page.locator('[data-object="chandan"]');const from=await button.boundingBox();if(!from)throw new Error('No paste');await page.mouse.move(from.x+from.width/2,from.y+from.height/2);await page.mouse.down();await expect(status(page)).toHaveAttribute('data-held','true');const point=await screen(page,shrineRituals(deity.id,true).forehead);await page.mouse.move(point.x,point.y,{steps:5});await page.mouse.up();await expect(status(page)).toHaveAttribute('data-chandan','true');await idle(page);
 }
 await page.getByLabel('Choose a shrine').selectOption('ganesh');await expect(status(page)).toHaveAttribute('data-chandan','true');expect(errors).toEqual([]);
});
test('mobile shrine selector and deity-specific illustration remain usable',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/?deity=lakshmi');await expect(page.locator('[data-object]')).toHaveCount(6,{timeout:60000});await page.getByRole('button',{name:'Display and audio settings'}).click();await page.getByLabel('Use 2D illustration').check();await expect(page.getByRole('img',{name:'Illustrated Maa Lakshmi shrine'})).toBeVisible();await page.getByRole('button',{name:'Close settings'}).click();await page.getByLabel('Choose a shrine').selectOption('ram');await expect(page.getByRole('img',{name:'Illustrated Shri Ram shrine'})).toBeVisible();
});
