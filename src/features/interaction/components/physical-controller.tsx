'use client';
import {useEffect,useLayoutEffect,useMemo,useRef,useSyncExternalStore} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Html} from '@react-three/drei';
import * as THREE from 'three';
import type {ShrineRituals} from '@/features/pooja/domain/physical-rituals';
import type {PhysicalInteraction} from '@/features/interaction/lib/physical-interaction';

export function PhysicalController({engine,config,reduced}:{engine:PhysicalInteraction;config:ShrineRituals;reduced:boolean}){
 const {camera,gl,invalidate,scene,size}=useThree(),snap=useSyncExternalStore(engine.subscribe,engine.getSnapshot,engine.getSnapshot),target=useRef<THREE.Mesh>(null);
 const scratch=useMemo(()=>({ray:new THREE.Raycaster(),pointer:new THREE.Vector2(),point:new THREE.Vector3(),projected:new THREE.Vector3(),plane:new THREE.Plane(new THREE.Vector3(0,0,1),-.90),start:{x:0,y:0},moved:false}),[]);
 useEffect(()=>{
  let assistTimer:ReturnType<typeof setTimeout>|undefined;
  function move(e:PointerEvent){if(!engine.getSnapshot().held||engine.pointer!==e.pointerId)return;const rect=gl.domElement.getBoundingClientRect();scratch.pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);camera.updateMatrixWorld();scratch.ray.setFromCamera(scratch.pointer,camera);target.current?.updateWorldMatrix(true,false);
   if(Math.hypot(e.clientX-scratch.start.x,e.clientY-scratch.start.y)>7){scratch.moved=true;clearTimeout(assistTimer);}
   const visible=e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom&&document.elementFromPoint(e.clientX,e.clientY)===gl.domElement;
   const hit=visible&&target.current?scratch.ray.intersectObject(target.current,false)[0]:undefined;
   const solids:THREE.Object3D[]=[];scene.traverse(o=>{if(o.userData.dropOccluder)solids.push(o);});const obstruction=hit?scratch.ray.intersectObjects(solids,false)[0]:undefined;
   const valid=!!hit&&(!obstruction||obstruction.distance>hit.distance-.10);
   if(valid)engine.move(hit!.point.toArray(),true,e.pointerId);
   else{scratch.ray.ray.intersectPlane(scratch.plane,scratch.point);engine.move(scratch.point.toArray(),false,e.pointerId);}invalidate();
  }
  function down(e:PointerEvent){if(engine.getSnapshot().latched)engine.retake(e.pointerId);scratch.start={x:e.clientX,y:e.clientY};scratch.moved=false;
   // A stationary long hold provides the same physical lift on touch/switch access.
   clearTimeout(assistTimer);assistTimer=setTimeout(()=>{if(!scratch.moved&&engine.getSnapshot().held&&engine.object?.ritual==='water')engine.assist();},550);
  }
  function up(e:PointerEvent){clearTimeout(assistTimer);if(engine.pointer!==e.pointerId)return;const alreadyLatched=engine.getSnapshot().latched;move(e);engine.release(e.pointerId,!scratch.moved&&!alreadyLatched);gl.domElement.style.cursor='auto';try{gl.domElement.releasePointerCapture(e.pointerId);}catch{}invalidate();}
  const cancel=()=>{clearTimeout(assistTimer);engine.cancel();gl.domElement.style.cursor='auto';invalidate();};const visibility=()=>{if(document.hidden)cancel();};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')cancel();};
  window.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);window.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);
  const lost=()=>{if(engine.getSnapshot().held&&!engine.getSnapshot().latched)cancel();};gl.domElement.addEventListener('lostpointercapture',lost);
  return()=>{cancel();window.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);gl.domElement.removeEventListener('lostpointercapture',lost);};
 },[engine,camera,gl,invalidate,scene,scratch]);
 useLayoutEffect(()=>{engine.setWake(invalidate);return()=>engine.setWake(()=>{});},[engine,invalidate]);
 useFrame((_,dt)=>{engine.step(dt,reduced);for(const item of config.objects){const anchor=engine.anchors.get(item.ritual);if(!anchor)continue;scratch.projected.set(...item.rest);if(item.ritual==='bell')scratch.projected.y+=.2;scratch.projected.project(camera);const x=Math.round((scratch.projected.x+1)*size.width*5)/10,y=Math.round((1-scratch.projected.y)*size.height*5)/10,transform=`translate3d(${x}px,${y}px,0)`;if(anchor.style.transform!==transform)anchor.style.transform=transform;}},-1);
 const item=config.objects.find(o=>o.ritual===snap.ritual);
 if(!item||!snap.held)return null;
 return <group position={item.zone.center} scale={item.zone.size}><mesh ref={target} name={`target-${item.ritual}`}><sphereGeometry args={[1,24,16]}/><meshBasicMaterial color={snap.valid?'#f8e6ac':'#d9ac5b'} transparent opacity={snap.valid?.065:.028} depthWrite={false}/></mesh><Html center position={[0,1.35,0]} style={{pointerEvents:'none'}} zIndexRange={[4,0]}><span className="physical-target">{item.zone.label}</span></Html></group>;
}
