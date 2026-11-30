'use client';
import {useEffect,useMemo} from 'react';
import {useRitualReflections} from '@/lib/three/reflections';
import {useTexture} from '@react-three/drei/core/Texture';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
import {JALADHARI_PROFILE,SHIVA} from '@/features/deities/domain/shiva-layout';

function SuspensionChains({low,environment}:{low:boolean;environment:THREE.Texture|null}){
 const {geometry,material,matrices}=useMemo(()=>{
  const geometry=new THREE.TorusGeometry(.028,.007,low?5:7,low?12:18),material=new THREE.MeshStandardMaterial({color:'#c38b35',metalness:.88,roughness:.26,envMap:environment,envMapIntensity:1.15});
  const starts=[[-.34,.69,0],[.34,.69,0],[0,.69,-.32]],ends=[[-.18,SHIVA.chainCeiling-SHIVA.vessel[1],0],[.18,SHIVA.chainCeiling-SHIVA.vessel[1],0],[0,SHIVA.chainCeiling-SHIVA.vessel[1],-.20]],matrices:THREE.Matrix4[]=[];
  for(let strand=0;strand<3;strand++){
   const a=new THREE.Vector3(...starts[strand] as [number,number,number]),b=new THREE.Vector3(...ends[strand] as [number,number,number]),direction=b.clone().sub(a),count=Math.ceil(direction.length()/.047)+1;
   const alignment=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
   for(let i=0;i<count;i++){
    const q=alignment.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),(i%2)*Math.PI/2));
    matrices.push(new THREE.Matrix4().compose(a.clone().lerp(b,i/(count-1)),q,new THREE.Vector3(.8,1.15,1)));
   }
  }
  return {geometry,material,matrices};
 },[low,environment]);
 useEffect(()=>()=>{geometry.dispose();material.dispose();},[geometry,material]);
 return <instancedMesh name="three-brass-suspension-chains" args={[geometry,material,matrices.length]} ref={mesh=>{if(mesh){matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}}}/>;
}

function SacredCord(){
 const {geometry,bead}=useMemo(()=>{
  const parts:THREE.BufferGeometry[]=[];
  const path=(points:THREE.Vector3Tuple[],radius:number)=>parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),28,radius,6,false));
  for(const y of [.674,.692]){const g=new THREE.TorusGeometry(.302,.010,8,80);g.rotateX(Math.PI/2);g.translate(0,y,0);parts.push(g);}
  path([[.207,.69,.22],[.26,.71,.27],[.285,.67,.26],[.215,.67,.23],[.19,.70,.29],[.17,.66,.26],[.219,.68,.23]],.009);
  path([[.218,.67,.235],[.24,.57,.32],[.245,.48,.365]],.008);
  path([[.218,.67,.235],[.28,.57,.30],[.30,.53,.34]],.008);
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9;path([[.245+Math.sin(a)*.012,.385,.372+Math.cos(a)*.008],[.247+Math.sin(a)*.014,.31,.375+Math.cos(a)*.011],[.25+Math.sin(a)*.018,.235+(i%3)*.007,.378+Math.cos(a)*.014]],.0035);}
  const geometry=mergeGeometries(parts,false)!;parts.forEach(g=>g.dispose());
  const bead=new THREE.SphereGeometry(1,32,24),position=bead.attributes.position;
  for(let i=0;i<position.count;i++){const x=position.getX(i),y=position.getY(i),z=position.getZ(i),a=Math.atan2(z,x),r=1+.10*Math.sin(a*10)+.06*Math.sin(y*43+a*17);position.setXYZ(i,x*.042*r,y*.055*r,z*.042*r);}
  bead.computeVertexNormals();return {geometry,bead};
 },[]);
 useEffect(()=>()=>{geometry.dispose();bead.dispose();},[geometry,bead]);
 return <group name="red-sacred-thread-rudraksha-and-tassel">
  <mesh geometry={geometry}><meshStandardMaterial color="#b52213" roughness={.9}/></mesh>
  <mesh geometry={bead} position={[.245,.435,.367]}><meshStandardMaterial color="#653017" roughness={.85}/></mesh>
  {[.37,.493].map(y=><mesh key={y} position={[.245,y,.37]}><sphereGeometry args={[.013,12,8]}/><meshStandardMaterial color="#ba8437" metalness={.82} roughness={.3}/></mesh>)}
 </group>;
}

export default function Jaladhari({low}:{low:boolean}){
 const environment=useRitualReflections();
 const [map,bumpMap]=useTexture(['/textures/rituals/jaladhari-brass.webp','/textures/rituals/jaladhari-relief.webp']);
 const geometry=useMemo(()=>{
  const g=new THREE.LatheGeometry(JALADHARI_PROFILE.map(([r,y])=>new THREE.Vector2(r,y)),low?48:80),uv=g.attributes.uv,p=g.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setY(i,p.getY(i)/SHIVA.vesselHeight);
  g.rotateY(Math.PI);return g;
 },[low]);
 useMemo(()=>{map.colorSpace=THREE.SRGBColorSpace;map.wrapS=bumpMap.wrapS=THREE.RepeatWrapping;},[map,bumpMap]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <group name="hanging-engraved-brass-jaladhari" position={SHIVA.vessel}>
  <mesh geometry={geometry} castShadow receiveShadow><meshPhysicalMaterial map={map} bumpMap={bumpMap} bumpScale={.0025} metalness={.82} roughness={.34} clearcoat={.17} clearcoatRoughness={.25} envMap={environment} envMapIntensity={1.15}/></mesh>
  {[{y:.833,r:.355,t:.014},{y:.71,r:.29,t:.007},{y:.19,r:.30,t:.007},{y:.065,r:.052,t:.005}].map(({y,r,t},i)=><mesh key={i} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,t,8,low?48:80]}/><meshStandardMaterial color="#c5984a" metalness={.88} roughness={.25} envMap={environment} envMapIntensity={1.15}/></mesh>)}
  <mesh position={[0,.006,0]}><cylinderGeometry args={[.017,.017,.005,16]}/><meshStandardMaterial color="#1c1309" roughness={.5}/></mesh>
  {[[-.34,.69,0],[.34,.69,0],[0,.69,-.32]].map((p,i)=><mesh key={i} position={p as [number,number,number]} rotation={i===2?[0,Math.PI/2,0]:[0,0,0]}><torusGeometry args={[.052,.011,8,24]}/><meshStandardMaterial color="#be8b38" metalness={.88} roughness={.28} envMap={environment} envMapIntensity={1.15}/></mesh>)}
  <SuspensionChains low={low} environment={environment}/><SacredCord/>
  <mesh position={[0,.78,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.255,48]}/><meshPhysicalMaterial color="#5a4121" metalness={.2} roughness={.12} transparent opacity={.65}/></mesh>
 </group>;
}
