'use client';
import {useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {SHIVA,shivaCrownY} from '@/features/deities/domain/shiva-layout';
import type {PhysicalInteraction} from '@/features/interaction/lib/physical-interaction';
import {ShivlingWaterSurface} from './shivling-water-surface';

// A reused ballistic ribbon and particle buffer, rather than a fluid solver.
export default function AbhishekEffect({engine,low,reduced=false}:{engine:PhysicalInteraction;low:boolean;reduced?:boolean}){
 const root=useRef<THREE.Group>(null),particles=useRef<THREE.Points>(null),ribbon=useRef<THREE.Mesh>(null),age=useRef(0),count=low?40:80;
 const data=useMemo(()=>{const positions=new Float32Array(count*3),vertices=new Float32Array(25*7*3),indices:number[]=[];for(let i=0;i<24;i++)for(let j=0;j<6;j++){const a=i*7+j,b=a+7;indices.push(a,b,a+1,a+1,b,b+1);}const impact=new THREE.Vector3();return {positions,vertices,indices:new Uint16Array(indices),point:new THREE.Vector3(),impact,velocity:new THREE.Vector3(),time:{value:0},impactUniform:{value:impact}};},[count]);
 useFrame((_,dt)=>{
  if(root.current)root.current.visible=engine.flowing;if(!engine.flowing)return;
  age.current+=reduced?0:Math.min(dt,.05);data.time.value=reduced?0:age.current;data.velocity.copy(engine.direction).multiplyScalar(.22);
  const at=(t:number)=>{data.point.copy(engine.mouth).addScaledVector(data.velocity,t);data.point.y-=2.8*t*t;return data.point;};
  let fall=.65;
  for(let t=.01;t<=.65;t+=.01){const p=at(t),r=Math.hypot(p.x,p.z+.45);if(r<=SHIVA.radius&&p.y<=shivaCrownY(r)+.012){fall=t;break;}}
  data.impact.copy(at(fall));
  for(let i=0;i<=24;i++){const p=at(fall*i/24);for(let j=0;j<=6;j++){const a=j*Math.PI/3;data.vertices.set([p.x+Math.cos(a)*.008,p.y,p.z+Math.sin(a)*.008],(i*7+j)*3);}}
  if(ribbon.current)ribbon.current.geometry.attributes.position.needsUpdate=true;
  for(let i=0;i<count;i++){
   const q=(age.current*1.5+i*.618034)%1,a=i*2.39996;
   if(i%3===0){const p=at(fall*q);data.positions.set([p.x+Math.sin(a)*.008,p.y,p.z+Math.cos(a)*.008],i*3);}
   else if(i%3===1){const r=q*.16;data.positions.set([data.impact.x+Math.cos(a)*r,data.impact.y+.02+Math.sin(q*Math.PI)*.055-q*.04,data.impact.z+Math.sin(a)*r],i*3);}
   else data.positions.set([.56+q*1.10,SHIVA.basin+.008-q*.018,-.45+Math.sin(a)*.025],i*3);
  }if(particles.current)particles.current.geometry.attributes.position.needsUpdate=true;
 });
 return <group ref={root} visible={false} name="abhishek-effect">
  <mesh ref={ribbon} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data.vertices,3]}/><bufferAttribute attach="index" args={[data.indices,1]}/></bufferGeometry><meshBasicMaterial color="#d0e2dc" transparent opacity={.48} side={THREE.DoubleSide} depthWrite={false}/></mesh>
  <ShivlingWaterSurface time={data.time} impact={data.impactUniform} low={low}/>
  <points ref={particles} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data.positions,3]}/></bufferGeometry><pointsMaterial color="#e1ece1" size={.014} transparent opacity={.6} depthWrite={false}/></points>
 </group>;
}
