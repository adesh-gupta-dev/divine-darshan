'use client';
import {Suspense,useEffect,useLayoutEffect,useMemo,useRef,useSyncExternalStore} from 'react';
import {useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import {Html,useGLTF} from '@react-three/drei';
import * as THREE from 'three';
import {samagri,type PhysicalObject,type SamagriAsset,type ShrineRituals} from '@/features/pooja/domain/physical-rituals';
import {sourcePosition,pickSourceIndex,offeringPosition} from '@/features/pooja/domain/placements';
import type {PhysicalInteraction} from '@/features/interaction/lib/physical-interaction';
import type {RitualState,Offering} from '@/features/pooja/domain/ritual-state';
import type {Point3} from '@/lib/three/types';
import {useRitualReflections} from '@/lib/three/reflections';

type WorldProps={config:ShrineRituals;engine:PhysicalInteraction;state:RitualState;reduced:boolean;onTap:(item:PhysicalObject,index:number)=>void};
type SourceProps=WorldProps&{item:PhysicalObject;env:THREE.Texture|null};
const pieceGeometry=new WeakMap<THREE.Mesh,THREE.BufferGeometry>();
function Asset({id,env,highlight=false}:{id:SamagriAsset;env:THREE.Texture|null;highlight?:boolean}){
 const gltf=useGLTF(samagri[id].url,false,true);
 const {object,materials}=useMemo(()=>{const object=gltf.scene.clone(true),materials:THREE.MeshStandardMaterial[]=[];object.traverse(node=>{if(node instanceof THREE.Mesh){node.castShadow=false;node.receiveShadow=true;const clones=(Array.isArray(node.material)?node.material:[node.material]).map(m=>{const clone=m.clone() as THREE.MeshStandardMaterial;materials.push(clone);return clone;});node.material=Array.isArray(node.material)?clones:clones[0];}});if(id==='bell'){const clapper=object.getObjectByName('clapper');if(clapper){const pivot=new THREE.Group();pivot.name='clapper-pivot';pivot.position.y=.28;object.add(pivot);object.updateMatrixWorld(true);pivot.attach(clapper);}}return {object,materials};},[gltf.scene,id]);
 useEffect(()=>{for(const material of materials){material.envMap=env;material.envMapIntensity=.8;material.emissive.set('#a97832');material.emissiveIntensity=highlight?.19:0;material.needsUpdate=true;}},[materials,env,highlight]);
 useEffect(()=>()=>materials.forEach(m=>m.dispose()),[materials]);
 return <primitive object={object} dispose={null}/>;
}
function Flame({point,reduced}:{point:number[];reduced:boolean}){
 const ref=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(ref.current){ref.current.scale.y=reduced?1:1+.10*Math.sin(clock.elapsedTime*18+point[0]);ref.current.rotation.z=reduced?0:.08*Math.sin(clock.elapsedTime*11);}});
 return <group position={point as Point3} ref={ref}><mesh position={[0,.045,0]} scale={[.022,.07,.022]}><sphereGeometry args={[1,10,8]}/><meshBasicMaterial color="#ef9b36" transparent opacity={.78}/></mesh><mesh position={[0,.025,.002]} scale={[.010,.038,.010]}><sphereGeometry args={[1,8,8]}/><meshBasicMaterial color="#fff3be"/></mesh></group>;
}
function Lamps({id,reduced}:{id:'diya'|'aarti-thali';reduced:boolean}){return <>{samagri[id].flames.map((p,i)=><Flame key={i} point={p} reduced={reduced}/>)}<pointLight name={`${id}-warm-light`} position={[0,.18,0]} color="#ffb55c" intensity={id==='diya'?1.2:2.3} distance={2.7} decay={2}/></>;}
function itemsFor(item:PhysicalObject,state:RitualState):Offering[]{return item.ritual==='flower'?state.flowers:item.ritual==='bilva'?state.bilva:item.ritual==='prasad'?state.prasadItems:[];}
function Pieces({item,engine,state,offered=false,config,reduced}:{item:PhysicalObject;engine:PhysicalInteraction;state:RitualState;offered?:boolean;config:ShrineRituals;reduced:boolean}){
 const gltf=useGLTF(samagri[item.asset].url,false,true),ref=useRef<THREE.InstancedMesh>(null),age=useRef(0);
 const mesh=useMemo(()=>{let result:THREE.Mesh|undefined;gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(node=>{if(node instanceof THREE.Mesh)result=node;});return result!;},[gltf.scene]);
 const geometry=useMemo(()=>{let baked=pieceGeometry.get(mesh);if(!baked){baked=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);pieceGeometry.set(mesh,baked);}return baked;},[mesh]);
 const work=useMemo(()=>({matrix:new THREE.Matrix4(),q:new THREE.Quaternion(),p:new THREE.Vector3(),s:new THREE.Vector3(1,1,1)}),[]);
 const used=itemsFor(item,state);useEffect(()=>{age.current=0;},[used.length]);
 useFrame((_,dt)=>{const instance=ref.current;if(!instance)return;age.current=Math.min(1,age.current+dt*3);const snap=engine.getSnapshot();
  for(let i=0;i<item.count;i++){
   const offering=used[i],hidden=offered?!offering:used.some(o=>(o.sourceIndex??o.slot)===i)||(snap.ritual===item.ritual&&snap.index===i);
   if(offered&&offering){work.p.set(...offeringPosition(config.id,item.ritual,offering.slot));if(i===used.length-1&&!reduced)work.p.y+=.10*(1-age.current)**3;}
   else work.p.set(...sourcePosition(item,i));
   work.q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP,i*2.4);work.s.setScalar(hidden?0:item.scale);work.matrix.compose(work.p,work.q,work.s);instance.setMatrixAt(i,work.matrix);
  }instance.instanceMatrix.needsUpdate=true;
 });
 return <instancedMesh name={offered?`offered-${item.ritual}`:`pieces-${item.ritual}`} ref={ref} args={[geometry,mesh.material,item.count]} frustumCulled={false} dispose={null} receiveShadow/>;
}
function Source({item,env,...world}:SourceProps){
 const {engine,state,reduced,onTap,config}=world,snap=useSyncExternalStore(engine.subscribe,engine.getSnapshot,engine.getSnapshot);
 const moving=useRef<THREE.Group>(null),bell=useRef<THREE.Group>(null),bellTime=useRef(10),lastBell=useRef(state.bell),hit=useRef<THREE.Mesh>(null);
 const {gl,camera,viewport,controls}=useThree();const held=snap.ritual===item.ritual,highlight=snap.hover===item.name||held;
 // Keep accessibility roots attached to the stable stage across Canvas remounts.
 const portal=useMemo(()=>({current:gl.domElement.closest<HTMLElement>('.stage')??document.querySelector<HTMLElement>('.stage')??gl.domElement}),[gl]);
 const used=itemsFor(item,state),remaining=Array.from({length:item.count},(_,i)=>i).filter(i=>!used.some(o=>(o.sourceIndex??o.slot)===i));
 const pick=(index:number,pointer:number)=>{if(item.mode==='tap'){onTap(item,index);return;}if(engine.begin(item,index,pointer)){if(controls)(controls as unknown as {enabled:boolean}).enabled=false;gl.domElement.style.cursor='grabbing';}};
 function down(e:ThreeEvent<PointerEvent>){e.stopPropagation();if(engine.getSnapshot().ritual)return;const index=e.instanceId!==undefined&&remaining.includes(e.instanceId)?e.instanceId:pickSourceIndex(item,remaining,e.ray);if(!remaining.length&&item.mode==='consume'&&item.ritual!=='chandan')return;pick(index,e.pointerId);if(item.mode!=='tap'){gl.domElement.setPointerCapture(e.pointerId);}}
 useFrame((_,dt)=>{
  if(moving.current){moving.current.visible=item.mode==='consume'?held:!held||engine.object===item;if(held){moving.current.position.copy(engine.position);moving.current.quaternion.copy(engine.rotation);}else{moving.current.position.set(...item.rest);moving.current.quaternion.identity();}}
  if(state.bell!==lastBell.current){lastBell.current=state.bell;bellTime.current=0;}
  bellTime.current+=dt;const swing=reduced?0:Math.exp(-bellTime.current*config.animations.bellDamping)*Math.sin(bellTime.current*9)*.42;
  if(bell.current){bell.current.rotation.z=swing;const clapper=bell.current.getObjectByName('clapper-pivot');if(clapper)clapper.rotation.z=reduced?0:Math.exp(-bellTime.current*2.5)*Math.sin(bellTime.current*13+1)*.65;}
  if(hit.current){const v=viewport.getCurrentViewport(camera,new THREE.Vector3(...item.rest));const radius=Math.max(item.container?.28:.18,v.width/Math.max(1,gl.domElement.clientWidth)*22);hit.current.scale.setScalar(radius);}
 });
 const tooltip=highlight&&!held;
 return <>
  {item.container&&<group position={[item.rest[0],.305,item.rest[2]]}><Asset id={item.container} env={env} highlight={highlight}/></group>}
  {item.mode==='consume'&&item.ritual!=='chandan'&&<group onPointerDown={down}><Pieces {...{item,engine,state,config,reduced}}/></group>}
  <group ref={moving} position={item.rest} visible={item.mode!=='consume'}>
   {item.ritual==='bell'?<group position={[0,.405,0]} ref={bell}><group position={[0,-.405,0]}><Asset id={item.asset} env={env} highlight={highlight}/></group></group>:<group scale={item.scale} position={item.ritual==='water'?[0,-.21,0]:[0,0,0]}><Asset id={item.asset} env={env} highlight={highlight}/></group>}
   {item.ritual==='diya'&&state.diya&&<Lamps id="diya" reduced={reduced}/>}
   {item.ritual==='aarti'&&held&&snap.held&&<Lamps id="aarti-thali" reduced={reduced}/>}
  </group>
  {item.ritual==='bell'&&<mesh position={[item.rest[0],3.42,item.rest[2]]}><cylinderGeometry args={[.009,.009,.66,8]}/><meshStandardMaterial color="#ab803a" metalness={.8} roughness={.4}/></mesh>}
  <mesh ref={hit} name={`pick-${item.ritual}`} position={item.ritual==='bell'?[item.rest[0],item.rest[1]+.2,item.rest[2]]:item.rest} onPointerDown={down} onPointerOver={e=>{e.stopPropagation();engine.hover(item.name);gl.domElement.style.cursor='grab';}} onPointerOut={()=>{engine.hover(null);if(!engine.getSnapshot().held)gl.domElement.style.cursor='auto';}}>
   <sphereGeometry args={[1,12,8]}/><meshBasicMaterial visible={false}/>
  </mesh>
  {tooltip&&<Html portal={portal} position={item.ritual==='bell'?[item.rest[0],item.rest[1]+.2,item.rest[2]]:item.rest} center zIndexRange={[5,0]} style={{pointerEvents:'none'}}><span className="physical-tooltip">{item.name}<small>{item.mode==='tap'?'Tap':item.ritual==='water'?'Hold - move above Shivling':item.ritual==='aarti'?'Hold - move clockwise':'Drag - or tap, then tap the target'}</small></span></Html>}
  {item.mode==='consume'&&item.ritual!=='chandan'&&<Pieces {...{item,engine,state,config,reduced}} offered/>}
 </>;
}
function ContactShadows({objects}:{objects:PhysicalObject[]}){
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);},[]);
 useEffect(()=>()=>map.dispose(),[map]);
 return <>{objects.filter(o=>o.ritual!=='bell').map(o=><mesh key={o.ritual} position={[o.rest[0],o.ritual==='aarti'?.029:.307,o.rest[2]]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[o.container?.68:.53,o.container?.68:.53]}/><meshBasicMaterial map={map} transparent depthWrite={false} opacity={.7}/></mesh>)}</>;
}
function ReadySignal({engine}:{engine:PhysicalInteraction}){const invalidate=useThree(s=>s.invalidate);useLayoutEffect(()=>{engine.setReady(true);invalidate();return()=>engine.setReady(false);},[engine,invalidate]);return null;}
export function PhysicalSamagri(props:WorldProps){const env=useRitualReflections();return <Suspense fallback={null}><ReadySignal engine={props.engine}/><ContactShadows objects={props.config.objects}/>{props.config.objects.map(item=><Source key={item.ritual} item={item} env={env} {...props}/>)}</Suspense>;}


