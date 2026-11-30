import {test,expect} from '@playwright/test';

test('guided pooja saves, restores and isolates progress through the extracted lifecycle hook',async({page})=>{
 await page.goto('/temple/shiva?enter=1&guide=1');const shiva=page.getByRole('region',{name:'Guided Bhagwan Shiva pooja'});
 await expect(shiva).toHaveCount(1);await shiva.getByRole('button',{name:'Next step',exact:true}).click();
 await expect(shiva.getByRole('heading',{level:2})).toHaveText('2. Jal Abhishek');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('divine-darshan-progress-v1')??'{}').step)).toBe(1);
 await page.reload();await expect(page.getByRole('region',{name:'Guided Bhagwan Shiva pooja'}).getByRole('heading',{level:2})).toHaveText('2. Jal Abhishek');
 await page.goto('/temple/ganesh?enter=1&guide=1');const ganesh=page.getByRole('region',{name:'Guided Shri Ganesh pooja'});await expect(ganesh.getByRole('heading',{level:2})).toHaveText('1. Remember Shri Ganesh');await ganesh.getByRole('button',{name:'Next step',exact:true}).click();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('divine-darshan-progress-v1-ganesh')??'{}').step)).toBe(1);
 await page.goto('/temple/shiva?enter=1&guide=1');await expect(page.getByRole('region',{name:'Guided Bhagwan Shiva pooja'}).getByRole('heading',{level:2})).toHaveText('2. Jal Abhishek');
});
