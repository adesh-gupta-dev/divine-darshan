import {test,expect,type Page} from '@playwright/test';
import * as THREE from 'three';
import {CAMERA,framingFov} from '@/features/temple/domain/camera-layout';
import {type Point3} from '@/lib/three/types';
import {shrineRituals,samagri} from '@/features/pooja/domain/physical-rituals';
import {sourcePosition} from '@/features/pooja/domain/placements';
import {status,enter,source,screen,projector,pick,drag,idle} from './physical-helpers';
test.setTimeout(180000);
test.use({trace:'off'});

test('physical objects replace the menu and support held water, returns, offerings, diya, bell and manual aarti',async({page:p})=>{
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));await enter(p);
 await expect(p.locator('.offering-altar,.ritual-grid,.drag-preview,.aarti-pad')).toHaveCount(0);expect(await p.locator('[data-object]').count()).toBe(8);
 await drag(p,'water');await expect(status(p)).toHaveAttribute('data-pouring','true');await p.waitForTimeout(3600);await expect(status(p)).toHaveAttribute('data-pouring','true');await p.screenshot({path:'test-results/physical-pouring.png'});
 await p.mouse.move(250,400,{steps:2});await expect(status(p)).toHaveAttribute('data-pouring','false');const w=await screen(p,[0,2.42,-.45]);await p.mouse.move(w.x,w.y,{steps:2});await expect(status(p)).toHaveAttribute('data-pouring','true');await p.mouse.up();await expect(status(p)).toHaveAttribute('data-pouring','false');await idle(p);
 const flower=shrineRituals('shiva',true).objects.find(o=>o.ritual==='flower')!,fourth=sourcePosition(flower,4);fourth[1]+=samagri.flower.height*.5;const f=await screen(p,fourth);await p.mouse.move(f.x,f.y);await p.mouse.down();await expect(status(p)).toHaveAttribute('data-source-index','4');const flowerTarget=await screen(p,flower.zone.center);await p.mouse.move(flowerTarget.x,flowerTarget.y,{steps:3});await p.mouse.up();await expect(status(p)).toHaveAttribute('data-flowers','1');await idle(p);
 await drag(p,'bilva');await p.mouse.up();await expect(status(p)).toHaveAttribute('data-bilva','1');await idle(p);
 await drag(p,'prasad');await p.mouse.up();await expect(status(p)).toHaveAttribute('data-prasad','1');await idle(p);
 const pasteBefore=await source(p,'chandan');await drag(p,'chandan');await p.mouse.up();await expect(status(p)).toHaveAttribute('data-chandan','true');await idle(p);const pasteAfter=await source(p,'chandan');expect(pasteAfter).toEqual(pasteBefore);
 for(let i=0;i<3;i++){const d=await source(p,'diya');await p.mouse.click(d.x,d.y);}await expect(status(p)).toHaveAttribute('data-diya','true');
 const b=await source(p,'bell');await p.mouse.click(b.x,b.y);await expect(status(p)).toHaveAttribute('data-bell','1');
 await pick(p,'aarti');const project=await projector(p);for(let i=0;i<=20;i++){const a=-i*Math.PI*2/18,q=project([Math.cos(a)*.72,1.45+Math.sin(a)*.57,.83]);await p.mouse.move(q.x,q.y);}
 await expect(status(p)).toHaveAttribute('data-aarti','true');await p.mouse.up();await idle(p);
 await p.screenshot({path:'test-results/physical-offerings.png'});expect(errors).toEqual([]);
});

test('keyboard, cancellation, tap-to-place and shrine isolation remain usable',async({page:p})=>{
 await enter(p);const water=p.locator('[data-object="water"]');await water.focus();await p.keyboard.down('Space');await expect(status(p)).toHaveAttribute('data-pouring','true');await p.keyboard.up('Space');await expect(status(p)).toHaveAttribute('data-pouring','false');await idle(p);
 await drag(p,'water');await expect(status(p)).toHaveAttribute('data-pouring','true');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect(status(p)).toHaveAttribute('data-pouring','false');await p.mouse.up();await idle(p);
 const f=await source(p,'flower');await p.mouse.click(f.x,f.y);await expect(status(p)).toHaveAttribute('data-held','true');const target=await screen(p,[0,.85,-.25]);await p.mouse.click(target.x,target.y);await expect(status(p)).toHaveAttribute('data-flowers','1');await idle(p);
 await p.locator('[data-object="chandan"]').focus();await p.keyboard.press('Enter');await idle(p);
 for(const id of ['ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram']){await p.getByLabel('Choose a shrine').selectOption(id);await expect(p.locator('[data-object]')).toHaveCount(6,{timeout:60000});await expect(p.locator('[data-object="water"],[data-object="bilva"]')).toHaveCount(0);await p.locator('[data-object="diya"]').focus();await p.keyboard.press('Enter');await expect(status(p)).toHaveAttribute('data-diya','true');}
 await p.getByLabel('Choose a shrine').selectOption('shiva');await expect(p.locator('[data-object]')).toHaveCount(8,{timeout:60000});await expect(status(p)).toHaveAttribute('data-flowers','1');
});

test('touch uses the full mobile canvas and safely cancels a held kalash',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await context.newPage();await enter(p);const rect=await p.locator('canvas').boundingBox();expect(rect?.height).toBe(780);expect(rect?.width).toBe(390);
 const cdp=await context.newCDPSession(p),a=await source(p,'water'),b=await screen(p,[0,2.42,-.45]);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x,y:a.y,id:1}]});await expect(status(p)).toHaveAttribute('data-held','true');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x,y:b.y,id:1}]});await expect(status(p)).toHaveAttribute('data-pouring','true');await p.screenshot({path:'test-results/physical-mobile.png'});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await expect(status(p)).toHaveAttribute('data-pouring','false');await idle(p);
 const diya=await source(p,'diya');await p.touchscreen.tap(diya.x,diya.y);await expect(status(p)).toHaveAttribute('data-diya','true');
 const f=await source(p,'flower'),target=await screen(p,[0,.85,-.25]);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:f.x,y:f.y,id:2}]});await expect(status(p)).toHaveAttribute('data-held','true');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:target.x,y:target.y,id:2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await expect(status(p)).toHaveAttribute('data-flowers','1');await idle(p);
 await p.touchscreen.tap(f.x,f.y);await expect(status(p)).toHaveAttribute('data-held','true');await p.touchscreen.tap(target.x,target.y);await expect(status(p)).toHaveAttribute('data-flowers','2');await idle(p);
 await context.close();
});
