'use client';
import {useEffect,useMemo} from 'react';
import {useTexture} from '@react-three/drei/core/Texture';
import * as THREE from 'three';
import {SHIVA,shivaProfile} from '@/features/deities/domain/shiva-layout';
import {useRitualReflections} from '@/lib/three/reflections';

function SacredFlowers(){
 const {geometry,material,matrices,colors}=useMemo(()=>{
  const geometry=new THREE.SphereGeometry(1,12,8),material=new THREE.MeshStandardMaterial({roughness:.85});
  const matrices:THREE.Matrix4[]=[],colors:THREE.Color[]=[],dummy=new THREE.Object3D();
  const sites=[new THREE.Vector3(0,SHIVA.crown+.016-SHIVA.origin[1],0),...Array.from({length:9},(_,i)=>{const a=i*2.399,r=i%2?1.035:.77;return new THREE.Vector3(Math.sin(a)*r,(i%2?.65:.61)-SHIVA.origin[1],Math.cos(a)*r);})];
  for(const [index,site] of sites.entries())for(let p=0;p<7;p++){
   const a=p*Math.PI*2/7+index*.37;dummy.position.copy(site).add(new THREE.Vector3(Math.sin(a)*.045,Math.sin(p)*(index===0?.012:.004),Math.cos(a)*.045));dummy.rotation.set(index===0?.35:.07*Math.sin(a),a,.07*Math.cos(a));dummy.scale.set(.031,index===0?.022:.012,.065);dummy.updateMatrix();matrices.push(dummy.matrix.clone());colors.push(new THREE.Color(index%3===0?'#b51e16':p%2?'#b32020':'#d63220'));
  }
  for(let i=0;i<28;i++){const a=i*2.399,r=.68+(i%5)*.075;dummy.position.set(Math.sin(a)*r,(r>.97?.65:.61)-SHIVA.origin[1]+Math.sin(i)*.003,Math.cos(a)*r);dummy.rotation.set(0,a,.1);dummy.scale.set(.018,.007,.033);dummy.updateMatrix();matrices.push(dummy.matrix.clone());colors.push(new THREE.Color(i%3?'#a91816':'#d2491d'));}
  return {geometry,material,matrices,colors};
 },[]);
 useEffect(()=>()=>{geometry.dispose();material.dispose();},[geometry,material]);
 return <instancedMesh name="reference-red-flower-decoration" args={[geometry,material,matrices.length]} ref={mesh=>{if(mesh){matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colors[i]);});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();}}}/>;
}

export default function Shivling({wet,chandan,onEnter}:{wet:boolean;chandan:boolean;onEnter:()=>void}){
 const environment=useRitualReflections();
 const [map,normalMap,roughnessMap]=useTexture(['/textures/murtis/shiva/basecolor.webp','/textures/murtis/shiva/normal.webp','/textures/murtis/shiva/roughness.webp']);
 const maps=useMemo(()=>{map.colorSpace=THREE.SRGBColorSpace;return {map,normalMap,normalScale:new THREE.Vector2(.12,.12),roughnessMap,metalness:0};},[map,normalMap,roughnessMap]);
 const profile=useMemo(()=>shivaProfile().map(([r,y])=>new THREE.Vector2(r,y-SHIVA.origin[1])),[]);
 const base=useMemo(()=>[[0,0],[.65,0],[.84,.025],[.90,.07],[.87,.12],[.84,.14],[.96,.17],[1.10,.22],[1.12,.29],[1.10,.33],[.98,.33],[.96,.29],[.90,.285],[.62,.285],[0,.285]].map(([r,y])=>new THREE.Vector2(r,y)),[]);
 const spout=useMemo(()=>{
  const shape=new THREE.Shape();shape.moveTo(.75,-.23);shape.lineTo(1.53,-.18);shape.quadraticCurveTo(1.72,-.17,1.72,0);shape.quadraticCurveTo(1.72,.17,1.53,.18);shape.lineTo(.75,.23);shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.02});g.rotateX(-Math.PI/2);return g;
 },[]);
 const groove=useMemo(()=>{const s=new THREE.Shape();s.moveTo(.79,-.065);s.lineTo(1.62,-.065);s.quadraticCurveTo(1.68,0,1.62,.065);s.lineTo(.79,.065);s.closePath();const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g;},[]);
 const stripes=useMemo(()=>[.93,1.03,1.13].map(y=>{
  const points=Array.from({length:17},(_,i)=>{const x=(i/16-.5)*.43;return new THREE.Vector3(x,y,Math.sqrt(SHIVA.radius**2-x*x)+.008);});
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.013,8,false);
 }),[]);
 const tilak=useMemo(()=>new THREE.LatheGeometry([[0,-.067],[.027,-.053],[.043,-.015],[.036,.031],[.012,.071],[0,.096]].map(([r,y])=>new THREE.Vector2(r,y)),24),[]);
 useEffect(()=>()=>{spout.dispose();groove.dispose();stripes.forEach(g=>g.dispose());tilak.dispose();},[spout,groove,stripes,tilak]);
 return <group name="reference-black-stone-shivling" position={SHIVA.origin} onClick={e=>{e.stopPropagation();onEnter();}}>
  <mesh castShadow receiveShadow><latheGeometry args={[base,80]}/><meshStandardMaterial {...maps} roughness={.76}/></mesh>
  <mesh geometry={spout} position={[0,.21,0]} castShadow receiveShadow><meshStandardMaterial {...maps} roughness={.7}/></mesh>
  <mesh geometry={groove} position={[0,.294,0]}><meshStandardMaterial color="#0b1010" roughness={wet?.16:.45}/></mesh>
  <mesh castShadow receiveShadow><latheGeometry args={[profile,80]}/><meshPhysicalMaterial {...maps} roughness={wet?.16:.39} clearcoat={wet?.65:.32} clearcoatRoughness={wet?.08:.18} envMap={environment} envMapIntensity={.35}/></mesh>
  {stripes.map((geometry,i)=><mesh key={i} geometry={geometry}><meshStandardMaterial color={chandan?'#d2ae70':'#d8c49a'} roughness={.84}/></mesh>)}
  <mesh geometry={tilak} position={[0,1.025,.564]} scale={[1,1,.32]}><meshStandardMaterial color="#a9140e" roughness={.76}/></mesh>
  {chandan&&<mesh position={[0,1.08,.583]} scale={[.021,.028,.008]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#d7ad67" roughness={.9}/></mesh>}
  <SacredFlowers/>
 </group>;
}
