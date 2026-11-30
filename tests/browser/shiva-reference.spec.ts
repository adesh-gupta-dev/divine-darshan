import {test,expect} from '@playwright/test';
import {enter,status,idle} from './physical-helpers';
test('reference Shivling and brass kalash load as native 3D assets with no timer controls',async({page})=>{
 const asset=page.waitForResponse(r=>new URL(r.url()).pathname==='/models/samagri/kalash.glb'&&r.status()===200);await enter(page);await asset;
 await expect(page.getByLabel('Pouring duration in seconds')).toHaveCount(0);await page.locator('[data-object="water"]').focus();await page.keyboard.down('Space');await expect(status(page)).toHaveAttribute('data-pouring','true');await page.screenshot({path:'test-results/shiva-physical-reference.png'});await page.keyboard.up('Space');await idle(page);
});
