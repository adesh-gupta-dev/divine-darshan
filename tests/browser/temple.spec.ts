import {test,expect} from '@playwright/test';
import {enter,pick,drag,idle,status} from './physical-helpers';
test('camera orbit, zoom, reset, resize and worship transitions remain usable',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await enter(page);
 await page.mouse.move(950,500);await page.mouse.down();await page.mouse.move(1200,200,{steps:8});await page.mouse.up();await page.mouse.wheel(0,-2500);await page.mouse.wheel(0,5000);
 await page.getByRole('button',{name:'Reset view',exact:true}).click();await page.setViewportSize({width:1024,height:768});await page.waitForTimeout(400);await drag(page,'bilva');await page.mouse.up();await expect(status(page)).toHaveAttribute('data-bilva','1');await idle(page);
 await page.getByRole('button',{name:'Back to darshan'}).click();await page.getByRole('button',{name:'Enter 3D temple',exact:true}).click();await expect(page.locator('[data-object]')).toHaveCount(8);expect(errors).toEqual([]);
});
test('escape, pointer interruption, reduced motion and illustration switching leave no held objects',async({page})=>{
 await enter(page);await pick(page,'water');await page.keyboard.press('Escape');await page.mouse.up();await idle(page);
 await pick(page,'flower');await page.evaluate(()=>window.dispatchEvent(new Event('pointercancel')));await page.mouse.up();await idle(page);
 await page.getByRole('button',{name:'Display and audio settings'}).click();await page.getByLabel('Reduced motion',{exact:true}).check();await page.getByRole('button',{name:'Close settings'}).click();await page.locator('[data-object="water"]').focus();await page.keyboard.down('Space');await expect(status(page)).toHaveAttribute('data-pouring','true');await page.keyboard.up('Space');await idle(page);
 await page.getByRole('button',{name:'Display and audio settings'}).click();await page.getByLabel('Use 2D illustration').check();await expect(page.locator('[data-object]')).toHaveCount(0);await expect(status(page)).toHaveAttribute('data-pouring','false');await page.getByLabel('Use 2D illustration').uncheck();await expect(page.locator('[data-object]')).toHaveCount(8);await expect(status(page)).toHaveAttribute('data-held','false');
});
