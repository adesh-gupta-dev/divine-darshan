'use client';
import {Component,Suspense,useEffect,useMemo,type ReactNode} from 'react';
import {useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei/core/Gltf';
import * as THREE from 'three';
import type {ShrineRituals} from '@/features/pooja/domain/physical-rituals';
import type {MurtiAsset} from '@/features/deities/lib/murti-assets';
import {reportDiagnostic} from '@/integrations/monitoring/diagnostics';

class ModelBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){reportDiagnostic('model_load_failed');}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function LoadedMurti({asset,low,chandan,onEnter,pattern}:{asset:MurtiAsset;low:boolean;chandan:boolean;onEnter:()=>void;pattern:ShrineRituals['tilak']}){
  const {gl,invalidate}=useThree();
  // Only the selected deity and LOD are loaded. Meshopt is bundled locally;
  // Draco is disabled, so rendering doesn't depend on a third-party decoder URL.
  const gltf=useGLTF(low?asset.mobile:asset.desktop,false,true);
  const object=useMemo(()=>{
    const clone=gltf.scene.clone(true);
    clone.traverse(node=>{if(node instanceof THREE.Mesh){node.castShadow=true;node.receiveShadow=true;}});
    return clone;
  },[gltf.scene]);
  useEffect(()=>{gl.shadowMap.needsUpdate=true;invalidate();},[object,gl,invalidate]);
  const mark=useMemo(()=>{const p=new THREE.Vector3(...(low&&asset.mobileForehead?asset.mobileForehead:asset.forehead));object.updateMatrixWorld(true);const ray=new THREE.Raycaster(p.clone().add(new THREE.Vector3(0,0,.5)),new THREE.Vector3(0,0,-1)),hit=ray.intersectObject(object,true)[0];const normal=hit?.face?hit.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld)):new THREE.Vector3(0,0,1);return {position:p.addScaledVector(normal,.002),rotation:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal)};},[asset,low,object]);
  return <group position={[0,.33,-.45]} scale={asset.displayScale} onClick={e=>{e.stopPropagation();onEnter();}}>
    <primitive object={object} dispose={null}/>
    {chandan&&<group name="applied-chandan" position={mark.position} quaternion={mark.rotation}>{pattern==='bindu'?<mesh><sphereGeometry args={[.009,12,8]}/><meshStandardMaterial color="#d4ad70" roughness={.9}/></mesh>:<>{pattern==='vaishnava'?<mesh><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(-.012,.02,0),new THREE.Vector3(-.01,-.012,0),new THREE.Vector3(0,-.020,0),new THREE.Vector3(.01,-.012,0),new THREE.Vector3(.012,.02,0)]),16,.0025,6,false]}/><meshStandardMaterial color="#d4ad70" roughness={.9}/></mesh>:[0].map(x=><mesh key={x} position={[x,.004,0]}><capsuleGeometry args={[.003,.028,4,8]}/><meshStandardMaterial color="#d4ad70" roughness={.9}/></mesh>)}<mesh position={[0,-.014,0]}><sphereGeometry args={[.005,10,8]}/><meshStandardMaterial color="#d4ad70" roughness={.9}/></mesh></>}</group>}
  </group>;
}
export function MurtiModel({asset,low,chandan,onEnter,fallback,pattern='vertical'}:{asset:MurtiAsset;low:boolean;chandan:boolean;onEnter:()=>void;fallback:ReactNode;pattern?:ShrineRituals['tilak']}){
  return <ModelBoundary key={`${asset.desktop}-${low}`} fallback={fallback}><Suspense fallback={fallback}><LoadedMurti {...{asset,low,chandan,onEnter,pattern}}/></Suspense></ModelBoundary>;
}
