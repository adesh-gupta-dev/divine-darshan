import {test} from 'node:test';
import {Ray,Vector3} from 'three';
import assert from 'node:assert/strict';
// Match Next's extensionless TypeScript/JSON imports in Node's native TS runner.
const {createPhysicalInteraction}=await import('../src/features/interaction/lib/physical-interaction.ts');
const {shrineRituals,samagri}=await import('../src/features/pooja/domain/physical-rituals.ts');
const {sourcePosition,pickSourceIndex,offeringPosition}=await import('../src/features/pooja/domain/placements.ts');
const {ritualReducer,initialRitualState}=await import('../src/features/pooja/domain/ritual-state.ts');
const config=shrineRituals('shiva');
function setup(){const offers=[],flows=[];return {offers,flows,engine:createPhysicalInteraction({offer:(o,i)=>offers.push([o.ritual,i]),pour:on=>flows.push(on),hint:()=>{}})};}
function settle(engine,n=120){for(let i=0;i<n;i++)engine.step(1/60);}
test('water has no duration limit, follows the vessel mouth and stops synchronously on exit/release',()=>{
 const {engine,flows}=setup(),water=config.objects.find(o=>o.ritual==='water');assert.ok(engine.begin(water,0,1));assert.equal(engine.begin(water,0,2),false);
 engine.move(water.zone.center,true,2);settle(engine);assert.equal(engine.flowing,false);
 engine.move(water.zone.center,true,1);settle(engine,3600);assert.equal(engine.flowing,true);assert.ok(engine.mouth.distanceTo({x:0,y:2.42,z:-.45})<.001);
 engine.move([2,1,1],false,1);assert.equal(engine.flowing,false);engine.move(water.zone.center,true,1);settle(engine);assert.equal(engine.flowing,true);
 engine.release(2);assert.equal(engine.flowing,true);engine.release(1);assert.equal(engine.flowing,false);settle(engine);assert.equal(engine.getSnapshot().phase,'IDLE');assert.deepEqual(flows,[true,false,true,false]);
});
test('cancellation returns a scoop to its exact source and ignores duplicate release',()=>{
 const {engine,offers}=setup(),flower=config.objects.find(o=>o.ritual==='flower');engine.begin(flower,4,8);engine.move([-99,-99,-99],false,8);settle(engine,10);assert.ok(engine.desired.y>=.55&&engine.desired.x>=-2.1&&engine.desired.z>=.78);engine.cancel();engine.release(8);settle(engine);assert.deepEqual(engine.position.toArray(),sourcePosition(flower,4));assert.equal(offers.length,0);assert.equal(engine.getSnapshot().phase,'IDLE');
});
test('a consumable is offered once and its source identity survives shrine storage',()=>{
 const {engine,offers}=setup(),flower=config.objects.find(o=>o.ritual==='flower');engine.begin(flower,4,1);engine.assist();engine.release(1);engine.release(1);settle(engine);assert.deepEqual(offers,[['flower',4]]);
 let state=ritualReducer(initialRitualState,{type:'offer',ritual:'flower',sourceIndex:4});state=ritualReducer(state,{type:'offer',ritual:'flower',sourceIndex:4});assert.equal(state.flowers.length,1);assert.equal(state.flowers[0].sourceIndex,4);
});
test('clockwise aarti is continuous and requires a full circle',()=>{
 const {engine,offers}=setup(),tray=config.objects.find(o=>o.ritual==='aarti');engine.begin(tray,0,1);
 for(let i=0;i<=60;i++){const a=i*.12;engine.move([Math.cos(a)*.7,1.45+Math.sin(a)*.6,.83],true,1);}assert.equal(offers.length,0);
 for(let i=0;i<=60;i++){const a=7.2-i*.12;engine.move([Math.cos(a)*.7,1.45+Math.sin(a)*.6,.83],true,1);}assert.deepEqual(offers,[['aarti',0]]);engine.cancel();settle(engine);assert.equal(engine.getSnapshot().phase,'IDLE');
});
test('returning the thali from the right side clears Nandi before descending to its floor pose',()=>{
 const {engine}=setup(),tray=config.objects.find(o=>o.ritual==='aarti');engine.begin(tray,0,1);engine.move([.9,1.45,.83],true,1);settle(engine);engine.release(1);
 for(let i=0;i<240;i++){engine.step(1/60);const p=engine.position;assert.ok(!(Math.abs(p.x)<.48&&p.z>1.32&&p.z<2.98&&p.y<1.20),'The returning tray entered Nandi’s volume');}
 assert.equal(engine.getSnapshot().phase,'IDLE');assert.deepEqual(engine.position.toArray(),tray.rest);
});
test('all eight shrine configurations define appropriate rituals, source poses and bounded offering positions',()=>{
 const poses=new Set();for(const id of ['shiva','ganesh','vishnu','lakshmi','durga','hanuman','krishna','ram']){const c=shrineRituals(id,true);assert.equal(c.objects.length,id==='shiva'?8:6);assert.equal(c.abhishek,id==='shiva');assert.equal(c.objects.some(o=>o.ritual==='bilva'),id==='shiva');assert.equal(c.objects.some(o=>o.ritual==='water'),id==='shiva');poses.add(c.objects.find(o=>o.ritual==='chandan').rest[0]);for(const o of c.objects){assert.ok(o.rest.every(Number.isFinite));assert.ok(o.zone.size.every(n=>n>0));for(let i=0;i<o.count;i++)assert.ok(offeringPosition(id,o.ritual,i).every(Number.isFinite));}}assert.equal(poses.size,8);
});

test('container hit areas preserve the identity of the individual flower, leaf or sweet under the ray',()=>{
 for(const ritual of ['flower','bilva','prasad']){const item=config.objects.find(o=>o.ritual===ritual),available=Array.from({length:item.count},(_,i)=>i);for(const index of available){const center=new Vector3(...sourcePosition(item,index));center.y+=samagri[item.asset].height*item.scale*.5;const origin=new Vector3(0,2.48,7.45),ray=new Ray(origin,center.clone().sub(origin).normalize());assert.equal(pickSourceIndex(item,available,ray),index);assert.notEqual(pickSourceIndex(item,available.filter(i=>i!==index),ray),index);}}
});
