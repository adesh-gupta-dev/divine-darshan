import {test,expect} from '@playwright/test';
import {enter,status,idle} from './physical-helpers';
test('reference Shivling and brass kalash load as native 3D assets with no timer controls',async({page})=>{
 const asset=page.waitForResponse(r=>new URL(r.url()).pathname==='/models/samagri/kalash.glb'&&r.status()===200);await enter(page);await asset;
 await expect(page.getByLabel('Pouring duration in seconds')).toHaveCount(0);await page.locator('[data-object="water"]').focus();await page.keyboard.down('Space');await expect(status(page)).toHaveAttribute('data-pouring','true');await page.screenshot({path:'test-results/shiva-physical-reference.png'});await page.keyboard.up('Space');await idle(page);
});

for(const reduced of [false,true])test(`surface water ${reduced?'respects reduced motion':'animates on the GPU'} only while Jal Abhishek is pouring`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
 await page.addInitScript(()=>{
  const samples={writes:0,last:0};
  (window as Window&{waterShaderSamples?:typeof samples}).waterShaderSamples=samples;
  for(const prototype of [WebGLRenderingContext.prototype,WebGL2RenderingContext.prototype]){
   const locations=new WeakSet<WebGLUniformLocation>(),getLocation=prototype.getUniformLocation,setFloat=prototype.uniform1f;
   prototype.getUniformLocation=function(program:WebGLProgram,name:string){const location=Reflect.apply(getLocation,this,[program,name]);if(location&&name==='uTime')locations.add(location);return location;};
   prototype.uniform1f=function(location:WebGLUniformLocation|null,value:number){if(location&&locations.has(location)){samples.writes++;samples.last=value;}return Reflect.apply(setFloat,this,[location,value]);};
  }
 });
 const samples=()=>page.evaluate(()=>(window as Window&{waterShaderSamples?:{writes:number;last:number}}).waterShaderSamples!);
 await enter(page);expect((await samples()).writes).toBe(0);
 await page.locator('[data-object="water"]').focus();await page.keyboard.down('Space');await expect(status(page)).toHaveAttribute('data-pouring','true');
 await expect.poll(async()=>(await samples()).writes).toBeGreaterThan(0);
 if(reduced){await page.waitForTimeout(400);expect((await samples()).last).toBe(0);}
 else{const first=(await samples()).last;await expect.poll(async()=>(await samples()).last).toBeGreaterThan(first+.1);}
 await page.screenshot({path:`test-results/shiva-surface-water${reduced?'-reduced':''}.png`});
 await page.keyboard.up('Space');await idle(page);
 const stopped=(await samples()).writes;await page.waitForTimeout(400);expect((await samples()).writes).toBe(stopped);
 expect(errors).toEqual([]);
});
