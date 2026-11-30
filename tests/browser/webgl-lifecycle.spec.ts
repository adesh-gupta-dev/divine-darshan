import {test,expect} from '@playwright/test';

test('repeated darshan entry and exit release every renderer WebGL context',async({page})=>{
 test.setTimeout(180000);
 await page.addInitScript(()=>{
  const contexts:WebGLRenderingContext[]=[];
  (window as unknown as Window&{darshanContexts:WebGLRenderingContext[]}).darshanContexts=contexts;
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,options?:unknown){
   const context=Reflect.apply(original,this,[id,options]) as RenderingContext|null;
   if((id==='webgl'||id==='webgl2')&&context&&!contexts.includes(context as WebGLRenderingContext))contexts.push(context as WebGLRenderingContext);
   return context;
  } as typeof original;
 });
 await page.goto('/temple/ganesh');
 for(let cycle=0;cycle<3;cycle++){
  await page.getByRole('button',{name:'Enter 3D temple',exact:true}).click();await expect(page.locator('[data-object]')).toHaveCount(6,{timeout:60000});await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>(window as unknown as Window&{darshanContexts:WebGLRenderingContext[]}).darshanContexts.filter(context=>!context.isContextLost()).length)).toBe(1);
  await page.getByRole('button',{name:'Back to darshan',exact:true}).click();await expect(page.locator('canvas')).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>(window as unknown as Window&{darshanContexts:WebGLRenderingContext[]}).darshanContexts.every(context=>context.isContextLost())),{timeout:15000}).toBe(true);
 }
});
