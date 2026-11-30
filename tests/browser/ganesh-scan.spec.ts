import {test,expect} from '@playwright/test';
test('review actual scanned Ganesh desktop and mobile GLBs from four directions',async({page})=>{
  test.setTimeout(120000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const response=page.waitForResponse(r=>r.url().includes('/api/murti-preview')&&r.status()===200,{timeout:45000});
  await page.goto('/model-review');await expect(page.locator('canvas')).toBeVisible({timeout:45000});
  await response;
  for(const view of ['front','back','left','right']){
    await page.getByRole('button',{name:view,exact:true}).click();await page.waitForTimeout(350);
    await page.screenshot({path:`test-results/ganesh-scan-${view}.png`});
  }
  await page.getByRole('button',{name:'front',exact:true}).click();await page.getByLabel('Mobile LOD').check();await page.waitForTimeout(600);
  await page.screenshot({path:'test-results/ganesh-scan-mobile.png'});expect(errors).toEqual([]);
});

test('Ganesh shrine loads the painted mobile GLB and switches to the desktop GLB',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.setViewportSize({width:390,height:844});
 const mobile=page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/models/murtis/ganesh/mobile.glb')&&r.status()===200);
 await page.goto('/?deity=ganesh');await mobile;
 await expect(page.locator('canvas')).toBeVisible({timeout:45000});await page.waitForTimeout(1500);
 await page.locator('[data-object="chandan"]').focus();await page.keyboard.press('Enter');await expect(page.locator('[data-physical-state]')).toHaveAttribute('data-chandan','true');
 await page.screenshot({path:'test-results/ganesh-painted-shrine-mobile.png'});
 await page.setViewportSize({width:1440,height:900});
 await page.getByRole('button',{name:'Display and audio settings'}).click();
 const desktop=page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/models/murtis/ganesh/desktop.glb')&&r.status()===200);
 await page.getByLabel('Low graphics quality').uncheck();await desktop;
 await page.getByRole('button',{name:'Close settings'}).click();await page.waitForTimeout(1800);
 await page.screenshot({path:'test-results/ganesh-painted-shrine-desktop.png'});
 expect(errors).toEqual([]);
});
