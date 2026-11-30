import {Vector3,Quaternion,Euler} from 'three';
import type {PhysicalObject} from '@/features/pooja/domain/physical-rituals';
import {sourcePosition} from '@/features/pooja/domain/placements';
import type {Point3} from '@/lib/three/types';

export type InteractionPhase='IDLE'|'HOVERED'|'PICKED_UP'|'DRAGGING'|'TARGET_DETECTED'|'OFFERING'|'RELEASED'|'RETURNING'|'COMPLETED'|'CANCELLED';
export type PhysicalSnapshot={phase:InteractionPhase;ritual:PhysicalObject['ritual']|null;index:number;held:boolean;latched:boolean;valid:boolean;hover:string|null;ready:boolean};
export type PhysicalCallbacks={offer:(object:PhysicalObject,index:number)=>void;pour:(active:boolean)=>void;hint:(text:string)=>void};
export function createPhysicalInteraction(callbacks:PhysicalCallbacks){
 const listeners=new Set<()=>void>();let snapshot:PhysicalSnapshot={phase:'IDLE',ritual:null,index:0,held:false,latched:false,valid:false,hover:null,ready:false};
 const anchors=new Map<string,HTMLElement>();let wake=()=>{};
 const position=new Vector3(),desired=new Vector3(),rest=new Vector3(),rotation=new Quaternion(),desiredRotation=new Quaternion(),mouth=new Vector3(),direction=new Vector3(),localMouth=new Vector3(-.185,.21,0),up=new Vector3(0,1,0),identity=new Quaternion(),pourRotation=new Quaternion().setFromEuler(new Euler(0,0,1.4));
 let object:PhysicalObject|null=null,pointer:number|null=null,flow=false,returnAge=0,returnStage=0,returnHeight=1.5,angle:number|null=null,clockwise=0,aartiOffered=false,finishing=false;
 const emit=(patch:Partial<PhysicalSnapshot>)=>{snapshot={...snapshot,...patch};listeners.forEach(fn=>fn());};
 const pour=(active:boolean)=>{if(flow!==active){flow=active;callbacks.pour(active);}};
 function returnHome(){
  returnAge=0;desiredRotation.identity();returnHeight=Math.max(1.5,position.y);
  if(position.distanceTo(rest)<.35){returnStage=2;desired.copy(rest);}
  else{returnStage=0;desired.copy(position);desired.y=returnHeight;}
 }
 function hover(name:string|null){if(!snapshot.ritual)emit({hover:name,phase:name?'HOVERED':'IDLE'});}
 function begin(item:PhysicalObject,index:number,pointerId:number){
  if(snapshot.ritual)return false;object=item;pointer=pointerId;rest.set(...sourcePosition(item,index));position.copy(rest);desired.copy(rest);desired.y+=.20;rotation.identity();desiredRotation.identity();clockwise=0;angle=null;aartiOffered=false;finishing=false;
  emit({phase:'PICKED_UP',ritual:item.ritual,index,held:true,latched:false,valid:false,hover:null});callbacks.hint('');return true;
 }
 function move(point:Point3,valid:boolean,pointerId:number){
  if(!object||!snapshot.held||pointer!==pointerId)return;
  desired.set(...point);
  if(object.ritual==='water'&&valid){desiredRotation.copy(pourRotation);desired.set(...object.zone.center).sub(localMouth.clone().applyQuaternion(pourRotation));}
  else desiredRotation.identity();
  // The free movement corridor remains in front of the murti, above the platform.
  // Only a validated sacred contact zone permits movement behind this corridor.
  if(!valid){desired.x=Math.max(-2.1,Math.min(2.1,desired.x));desired.y=Math.max(object.ritual==='water'?.90:.73,Math.min(3.15,desired.y));desired.z=Math.max(.78,Math.min(1.65,desired.z));if(Math.abs(desired.x)<.46&&desired.y<1.39)desired.y=1.39;}
  if(object.ritual==='aarti'&&valid){
   desired.z=.83;const a=Math.atan2(desired.y-object.zone.center[1],desired.x),delta=angle===null?0:Math.atan2(Math.sin(a-angle),Math.cos(a-angle));
   if(Math.abs(delta)<.9)clockwise=Math.max(0,clockwise-delta);angle=a;
   if(clockwise>=Math.PI*2&&!aartiOffered){aartiOffered=true;emit({phase:'OFFERING'});callbacks.offer(object,snapshot.index);}
  }
  if(!valid)pour(false);
  if(valid!==snapshot.valid||snapshot.phase==='PICKED_UP')emit({valid,phase:valid?'TARGET_DETECTED':'DRAGGING'});
 }
 function assist(){if(!object||!snapshot.held)return;move(object.zone.center,true,pointer!);}
 function release(pointerId:number,latch=false){
  if(!object||!snapshot.held||pointerId!==pointer)return;
  pour(false);
  if(latch&&object.mode==='consume'&&!snapshot.valid){emit({latched:true});return;}
  const completed=object.mode==='consume'&&snapshot.valid;
  emit({phase:'RELEASED',held:false,latched:false});pointer=null;
  if(completed){finishing=true;callbacks.offer(object,snapshot.index);emit({phase:'COMPLETED'});}
  else{returnHome();emit({phase:'RETURNING'});}
 }
 function cancel(){
  if(finishing){finishing=false;object=null;pointer=null;emit({phase:'IDLE',ritual:null,held:false,latched:false,valid:false});return;}
  pour(false);if(!object||!snapshot.held&&(snapshot.phase==='RETURNING'||snapshot.phase==='CANCELLED'))return;
  pointer=null;returnHome();finishing=false;emit({phase:'CANCELLED',held:false,latched:false,valid:false});
 }
 function step(dt:number,reduced=false){
  if(!object)return;dt=Math.min(.12,Math.max(0,dt));
  if(finishing){object=null;emit({phase:'IDLE',ritual:null,valid:false});return;}
  const speed=reduced?1:1-Math.exp(-dt*13);position.lerp(desired,speed);rotation.slerp(desiredRotation,speed);
  mouth.copy(localMouth).applyQuaternion(rotation).add(position);direction.copy(up).applyQuaternion(rotation);
  if(snapshot.held&&object.ritual==='water'){
   const active=snapshot.valid&&rotation.angleTo(pourRotation)<.12&&position.distanceTo(desired)<.07;
   pour(active);if(active&&snapshot.phase!=='OFFERING')emit({phase:'OFFERING'});
  }
  if(!snapshot.held){
   returnAge+=dt;if(snapshot.phase==='CANCELLED')emit({phase:'RETURNING'});
   // Lift, travel above the obstacles, then lower. A direct diagonal return
   // from the right side of the deity would otherwise cross Nandi's head.
   if(returnStage===0&&position.distanceTo(desired)<.025&&rotation.angleTo(identity)<.05){returnStage=1;desired.copy(rest);desired.y=returnHeight;}
   else if(returnStage===1&&position.distanceTo(desired)<.025){returnStage=2;desired.copy(rest);}
   if(returnStage===2&&position.distanceTo(rest)<.008&&rotation.angleTo(identity)<.02||returnAge>4){position.copy(rest);rotation.identity();object=null;emit({phase:'IDLE',ritual:null,valid:false});}
  }
 }
 return {subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};},getSnapshot:()=>snapshot,anchors,setAnchor:(id:string,node:HTMLElement|null)=>{if(node)anchors.set(id,node);else anchors.delete(id);wake();},setWake:(fn:()=>void)=>{wake=fn;},wake:()=>wake(),setReady:(ready:boolean)=>{if(snapshot.ready!==ready)emit({ready});},hover,begin,move,assist,release,cancel,clear:()=>{cancel();object=null;emit({phase:"IDLE",ritual:null,hover:null});},step,retake:(id:number)=>{if(snapshot.latched)pointer=id;},position,rotation,desired,mouth,direction,get object(){return object;},get pointer(){return pointer;},get flowing(){return flow;}};
}
export type PhysicalInteraction=ReturnType<typeof createPhysicalInteraction>;
