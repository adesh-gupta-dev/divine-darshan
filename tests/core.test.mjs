import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CAMERA,framingFov} from '@/features/temple/domain/camera-layout';
import {offeringSlot,PRASAD_PLATE,TARGETS} from '@/features/pooja/domain/offering-layout';
import {ritualReducer,initialRitualState} from '../src/features/pooja/domain/ritual-state.ts';
import {deities,getDeity} from '@/features/deities/domain/deities';
import {shrineSteps} from '@/content/pooja-guides';
import {deityAudioPaths} from '@/features/audio/lib/deity-audio-paths';
import {SHIVA,JALADHARI_PROFILE,shivaProfile,shivaCrownY} from '../src/features/deities/domain/shiva-layout.ts';

const solids=[
  new THREE.Box3(new THREE.Vector3(-7,3.825,-6.2),new THREE.Vector3(7,4.175,4.8)),
  ...[-5.5,5.5].map(x=>new THREE.Box3(new THREE.Vector3(x-.175,0,-5.5),new THREE.Vector3(x+.175,4,4.5))),
  ...[-3.5,3.5].flatMap(x=>[-4,-.4,3.5].map(z=>new THREE.Box3(new THREE.Vector3(x-.46,0,z-.46),new THREE.Vector3(x+.46,3.85,z+.46)))),
];

test('jaladhari clears the roof and its nozzle stays aligned with the water target and Shivling crown',()=>{
 const rim=SHIVA.vessel[1]+Math.max(...JALADHARI_PROFILE.map(p=>p[1]));
 assert.ok(rim<SHIVA.chainCeiling&&SHIVA.chainCeiling+.04<3.825);
 assert.ok(SHIVA.vessel[1]>SHIVA.crown+.35);
 assert.equal(SHIVA.vessel[0],TARGETS.water.position[0]);assert.equal(SHIVA.vessel[2],TARGETS.water.position[2]);
 assert.ok(Math.abs(TARGETS.water.position[1]-SHIVA.crown)<TARGETS.water.scale[1]);
 assert.ok(Math.abs(shivaCrownY(0)-SHIVA.crown)<1e-8);
 for(const radius of [.12,.195,.27])assert.ok(shivaCrownY(radius)>.0+SHIVA.shoulder&&shivaCrownY(radius)<=SHIVA.crown);
 const stone=shivaProfile(),film=shivaProfile(.006);
 for(let i=0;i<stone.length;i++){assert.ok(film[i][0]>stone[i][0]);assert.ok(film[i][1]>stone[i][1]);}
});
function blocked(position,target){
  const direction=new THREE.Vector3().subVectors(target,position).normalize();
  const ray=new THREE.Ray(position,direction),hit=new THREE.Vector3();
  return solids.some(box=>ray.intersectBox(box,hit)&&position.distanceTo(hit)<position.distanceTo(target));
}
test('reproduces roof obstruction with the old allowed camera orbit',()=>{
  const target=new THREE.Vector3(0,1,-.45);
  const camera=new THREE.Vector3().setFromSphericalCoords(9,.55,0).add(target);
  assert.equal(blocked(camera,target),true);
});
test('every supported orbit stays below roof and inside pillars with a clear sightline',()=>{
  const target=new THREE.Vector3(...CAMERA.target);
  for(let radius=CAMERA.minDistance;radius<=CAMERA.maxDistance+.001;radius+=.1)
    for(let polar=CAMERA.minPolar;polar<=CAMERA.maxPolar+.001;polar+=.01)
      for(let azimuth=-CAMERA.maxAzimuth;azimuth<=CAMERA.maxAzimuth+.001;azimuth+=.02){
        const position=new THREE.Vector3().setFromSphericalCoords(radius,polar,azimuth).add(target);
        assert.ok(position.y+CAMERA.near<3.825);
        assert.ok(Math.abs(position.x)+CAMERA.near<3.04);
        assert.equal(blocked(position,target),false);
      }
});
test('portrait and landscape resize keep a finite responsive projection',()=>{
  for(const aspect of [.45,.7,1,1.6,2.8]){
    const fov=framingFov(aspect);assert.ok(fov>=40&&fov<=68);
    const halfWidth=7.9*Math.tan(fov*Math.PI/360)*aspect;
    assert.ok(halfWidth>=2.35);
  }
});
test('offerings retain unique bounded slots; stop, switch and reset clear active effects',()=>{
  let state=initialRitualState;
  for(let i=0;i<20;i++)state=ritualReducer(state,{type:'offer',ritual:'bilva',slot:0});
  assert.equal(state.bilva.length,9);assert.equal(new Set(state.bilva.map(x=>x.slot)).size,9);
  for(let i=0;i<20;i++)state=ritualReducer(state,{type:'offer',ritual:'flower',slot:1});
  assert.equal(state.flowers.length,14);assert.equal(new Set(state.flowers.map(x=>x.slot)).size,14);
  state=ritualReducer(state,{type:'offer',ritual:'water'});
  state=ritualReducer(state,{type:'pour',active:true});state=ritualReducer(state,{type:'pour',active:false});
  assert.ok(state.offered.includes('water'));assert.equal(state.pouring,false);
  state=ritualReducer(state,{type:'offer',ritual:'aarti'});assert.equal(state.aarti,true);
  state=ritualReducer(state,{type:'offer',ritual:'bell'});assert.equal(state.aarti,false);
  assert.equal(state.bilva.length,9);assert.equal(state.flowers.length,14);
  state=ritualReducer(state,{type:'reset'});assert.equal(state.offered.length,0);assert.equal(state.bilva.length,0);
});
test('surface placements map to deterministic slots',()=>{
  for(const point of [[0,1.99,-.45],[1,.65,-.45],[-1,.65,.3]]){
    for(const ritual of ['bilva','flower']){
      const slot=offeringSlot(ritual,point,0);assert.equal(slot,offeringSlot(ritual,point,0));assert.ok(slot>=0&&slot<(ritual==='bilva'?9:14));
    }
  }
});
test('prasad has a separate supported stand and clears every diya',()=>{
 for(const x of [-2.2,-1.5,1.5,2.2])assert.ok(Math.hypot(PRASAD_PLATE[0]-x,PRASAD_PLATE[2]-.65)>.35+.20+.08);
 assert.equal(TARGETS.prasad.position[0],PRASAD_PLATE[0]);assert.equal(TARGETS.prasad.position[2],PRASAD_PLATE[2]);
 assert.ok(PRASAD_PLATE[1]-.035>.42);
});

test('all eight shrines have distinct identities, appropriate offerings and separate audio paths',()=>{
 assert.equal(deities.length,8);assert.equal(new Set(deities.map(d=>d.id)).size,8);
 for(const deity of deities){
  assert.equal(getDeity(deity.id),deity);assert.ok(deity.greeting.length>0);
  assert.equal(deity.offerings.length,deity.id==='shiva'?8:6);
  if(deity.id!=='shiva'){
   assert.ok(!deity.offerings.includes('water'));assert.ok(!deity.offerings.includes('bilva'));
   const steps=shrineSteps(deity);assert.equal(steps.length,5);
   assert.ok(steps.every(step=>!step.ritual||deity.offerings.includes(step.ritual)));
   assert.ok(steps.every(step=>step.mantra===deity.greeting));
   assert.ok(deityAudioPaths(deity.id).mantra.includes(`/${deity.id}/`));
  }
 }
 assert.equal(getDeity('missing').id,'shiva');
});
test('restoring a shrine retains its placements and stops continuous effects',()=>{
 let state=ritualReducer(initialRitualState,{type:'offer',ritual:'flower',slot:3});
 state=ritualReducer(state,{type:'offer',ritual:'aarti'});state=ritualReducer(state,{type:'auto',active:true});
 const restored=ritualReducer(initialRitualState,{type:'restore',state});
 assert.equal(restored.flowers.length,1);assert.equal(restored.flowers[0].slot,3);
 assert.equal(restored.aarti,false);assert.equal(restored.autoAarti,false);assert.equal(restored.pouring,false);assert.equal(restored.ritual,null);
});
