'use client';
import {StaticTemple,StaticNandi,StableDust,StableSmoke,Box,Diya} from './temple-environment';
import {TempleLighting} from './temple-lighting';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {ContactShadows} from '@react-three/drei';
import StoneLinga from '@/features/deities/components/shivling';
import {memo,useMemo,useRef,useEffect,useSyncExternalStore} from 'react';
import {CameraController} from '@/features/temple/components/camera-controller';
import DeityModel from '@/features/deities/components/deity-model';
import {MurtiModel} from '@/features/deities/components/murti-model';
import {getMurtiAsset} from '@/features/deities/lib/murti-assets';
import type {Deity} from '@/features/deities/domain/deities';
import AbhishekEffect from '@/features/pooja/components/abhishek-effect';
import {CAMERA} from '@/features/temple/domain/camera-layout';
import type {PhysicalInteraction} from '@/features/interaction/lib/physical-interaction';
import {PhysicalSamagri} from '@/features/pooja/components/samagri-world';
import {PhysicalController} from '@/features/interaction/components/physical-controller';
import type {ShrineRituals,PhysicalObject} from '@/features/pooja/domain/physical-rituals';
import type {RitualState} from '@/features/pooja/domain/ritual-state';
import * as THREE from 'three';

export type SceneState={deity:Deity;state:RitualState;engine:PhysicalInteraction;config:ShrineRituals;enabled:boolean;reduced:boolean;low:boolean;onEnter:()=>void;cameraReset:number;onTap:(item:PhysicalObject,index:number)=>void};









const StableLinga=memo(StoneLinga);
function StaticShadowUpdates({revision}:{revision:string}){const {gl,invalidate}=useThree();useEffect(()=>{gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;invalidate();},[gl,invalidate,revision]);return null;}
function RenderPacing({active,reduced,low,bell}:{active:boolean;reduced:boolean;low:boolean;bell:number}){
 const invalidate=useThree(s=>s.invalidate),bellUntil=useRef(0);
 useEffect(()=>{if(bell>0)bellUntil.current=performance.now()+3200;},[bell]);
 // Low quality uses demand rendering while idle. Pointer/camera changes already
 // invalidate the canvas; held rituals and the bell retain their animation loop.
 useEffect(()=>{if(reduced&&!active)return;const timer=setInterval(()=>{if(!document.hidden&&(!low||active||performance.now()<bellUntil.current))invalidate();},active?(low?33:16):50);return()=>clearInterval(timer);},[invalidate,active,reduced,low]);
 return null;
}
function AdaptiveQuality({active,low}:{active:boolean;low:boolean}){
 const setDpr=useThree(s=>s.setDpr),gl=useThree(s=>s.gl),sample=useRef({time:0,frames:0});
 useFrame((_,dt)=>{
  if(!active||document.hidden){sample.current.time=sample.current.frames=0;return;}
  sample.current.time+=Math.min(1,dt);sample.current.frames++;
  if(sample.current.time<2||sample.current.frames<12)return;
  const average=sample.current.time/sample.current.frames,ceiling=Math.min(window.devicePixelRatio||1,low?1.25:1.5),current=gl.getPixelRatio();
  if(average>(low?.046:.030)&&current>.8)setDpr(Math.max(.8,current-.15));
  else if(average<.024&&current<ceiling)setDpr(Math.min(ceiling,current+.1));
  sample.current.time=sample.current.frames=0;
 });
 return null;
}
const TempleScene=memo(function TempleScene(s:SceneState){
 const asset=useMemo(()=>getMurtiAsset(s.deity.id),[s.deity.id]),interaction=useSyncExternalStore(s.engine.subscribe,s.engine.getSnapshot,s.engine.getSnapshot),state=s.state;
 return <Canvas frameloop="demand" camera={{position:CAMERA.position,fov:40,near:CAMERA.near,far:CAMERA.far}} resize={{debounce:0}} shadows={!s.low} dpr={s.low?[1,1.25]:[1,1.5]} gl={{antialias:!s.low,alpha:false,powerPreference:s.low?'low-power':'high-performance'}} onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.22;}}>
 <StaticShadowUpdates revision={`${s.deity.id}-${s.low}-${state.revision}-${interaction.phase==='IDLE'}`}/><RenderPacing low={s.low} active={!!interaction.ritual} reduced={s.reduced} bell={state.bell}/><AdaptiveQuality active={!!interaction.ritual} low={s.low}/><color attach="background" args={['#211913']}/><fog attach="fog" args={['#2b2119',9,20]}/><CameraController resetKey={s.cameraReset} disabled={interaction.held} reduced={s.reduced}/>
 <TempleLighting low={s.low}/><StaticTemple/><Box p={[0,.23,1.25]} s={[3.65,.14,.85]} c="#816a52"/>
 {s.deity.id==='shiva'?<><StableLinga wet={state.pouring||state.offered.includes('water')} chandan={state.chandan} onEnter={s.onEnter}/><StaticNandi/></>:<group key={s.deity.id}>{asset?<MurtiModel pattern={s.config.tilak} asset={asset} low={s.low} chandan={state.chandan} onEnter={s.onEnter} fallback={<DeityModel deity={s.deity} chandan={state.chandan} onEnter={s.onEnter}/>}/>:<DeityModel deity={s.deity} chandan={state.chandan} onEnter={s.onEnter}/>}</group>}
 {[-2.2,2.2].map(x=><Diya key={x} p={[x,.37,.65]} lit reduced={s.reduced}/>)}
 {s.enabled&&<><PhysicalController engine={s.engine} config={s.config} reduced={s.reduced}/><PhysicalSamagri key={`${s.deity.id}-${s.low}`} config={s.config} engine={s.engine} state={state} reduced={s.reduced} onTap={s.onTap}/></>}
 {s.deity.id==='shiva'&&<AbhishekEffect engine={s.engine} low={s.low} reduced={s.reduced}/>}
 {!s.low&&<><StableDust reduced={s.reduced}/><StableSmoke reduced={s.reduced}/><ContactShadows key={`${s.deity.id}-${state.revision}`} frames={1} position={[0,.304,-.45]} opacity={.45} scale={5} blur={2} far={3} resolution={256}/></>}
 </Canvas>;
});
export default TempleScene;
