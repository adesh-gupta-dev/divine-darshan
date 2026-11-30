'use client';
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function merged(parts:THREE.BufferGeometry[]){const result=mergeGeometries(parts);parts.forEach(part=>part.dispose());return result;}
function RepeatedPillarPart({geometry,color}:{geometry:THREE.BufferGeometry;color:string}){
  const ref=useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!ref.current)return;let i=0;const matrix=new THREE.Matrix4();
    for(const x of [-5.5,-3.5,3.5,5.5])for(const z of [-4,-.4,3.5])ref.current.setMatrixAt(i++,matrix.makeTranslation(x,0,z));
    ref.current.instanceMatrix.needsUpdate=true;ref.current.computeBoundingSphere();
  },[]);
  return <instancedMesh ref={ref} args={[geometry,undefined,12]} castShadow receiveShadow userData={{dropOccluder:true}}><meshStandardMaterial color={color} roughness={.82}/></instancedMesh>;
}
// The same carved geometry and colors, submitted as four instanced draw calls
// instead of 204 individual pillar meshes (and their shadow passes).
export default function TemplePillars(){
  const parts=useMemo(()=>[
    merged([.12,.36,3.5,3.74].map(y=>new THREE.BoxGeometry(.92,.22,.92).translate(0,y,0))),
    new THREE.CylinderGeometry(.34,.4,3.1,12).translate(0,1.95,0),
    merged(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return new THREE.CylinderGeometry(.055,.065,2.9,8).translate(Math.cos(a)*.34,1.95,Math.sin(a)*.34);})),
    merged([.58,.75,3.12,3.3].map(y=>new THREE.TorusGeometry(.37,.065,8,24).rotateX(Math.PI/2).translate(0,y,0))),
  ],[]);
  useEffect(()=>()=>parts.forEach(part=>part.dispose()),[parts]);
  return <>{parts.map((geometry,i)=><RepeatedPillarPart key={i} geometry={geometry} color={['#5d4938','#4a3b31','#806348','#876a4e'][i]}/>)}</>;
}
