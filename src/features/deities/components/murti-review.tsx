'use client';
import {Suspense,useEffect,useState} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei/core/OrbitControls';
import {useGLTF} from '@react-three/drei/core/Gltf';
import * as THREE from 'three';
import {deities,type DeityId} from '@/features/deities/domain/deities';

type View='front'|'back'|'left'|'right';
function Camera({view}:{view:View}){
 const {camera,invalidate,controls}=useThree();
 useEffect(()=>{
  const positions:Record<View,THREE.Vector3Tuple>={front:[0,.58,2.05],back:[0,.58,-2.05],left:[-2.05,.58,0],right:[2.05,.58,0]};
  camera.position.set(...positions[view]);camera.lookAt(0,.5,0);
  if(controls){const c=controls as unknown as {target:THREE.Vector3;update:()=>void};c.target.set(0,.5,0);c.update();}invalidate();
 },[view,camera,invalidate,controls]);return null;
}
function Sculpture({mobile,deity}:{mobile:boolean;deity:DeityId}){
 const {scene}=useGLTF(`/api/murti-preview?deity=${deity}&lod=${mobile?'mobile':'desktop'}`,false,true);
 return <primitive object={scene} dispose={null}/>;
}
export function MurtiReview(){
 const [view,setView]=useState<View>('front'),[mobile,setMobile]=useState(false),[deity,setDeity]=useState<DeityId>('ganesh');
 const selected=deities.find(d=>d.id===deity)!;
 return <main style={{height:'100svh',display:'flex',flexDirection:'column',background:'#18130f',padding:16,gap:12}}>
  <header><h1 style={{fontSize:23,color:'#e9c484'}}>{selected.name} - painted 3D preview</h1><p style={{fontSize:12}}>{deity==='ganesh'?'Reference colors on the existing scan; the original pose and integral accessories remain.':'Dedicated parametric sculpture with generated paint and separate sacred accessories.'}</p></header>
  <div style={{flex:1,minHeight:0,border:'1px solid #594735',borderRadius:8}}>
   <Canvas frameloop="demand" dpr={1} camera={{position:[0,.58,2.05],fov:36,near:.01,far:10}} gl={{antialias:true}} onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.3;}}>
    <color attach="background" args={['#25211d']}/><ambientLight intensity={.8}/><hemisphereLight args={['#eee3d0','#343433',1]}/>
    <directionalLight position={[2,3,4]} intensity={4} color="#fff0d8"/><directionalLight position={[-2,1,2]} intensity={2} color="#c6dbeb"/><directionalLight position={[0,2,-2]} intensity={2}/>
    <Suspense fallback={null}><Sculpture mobile={mobile} deity={deity}/></Suspense><OrbitControls makeDefault target={[0,.5,0]} enablePan={false} minDistance={1.3} maxDistance={3.5}/><Camera view={view}/>
   </Canvas>
  </div>
  <nav aria-label="Review model views" style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',paddingLeft:40}}>
   <select aria-label="Preview deity" value={deity} onChange={e=>setDeity(e.target.value as DeityId)} style={{background:'#2a2118',color:'#e9c484',padding:10}}>{deities.filter(d=>d.id!=='shiva').map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
   {(['front','back','left','right'] as const).map(side=><button key={side} className="btn btn-outline" aria-pressed={view===side} onClick={()=>setView(side)}>{side}</button>)}
   <label style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox" checked={mobile} onChange={e=>setMobile(e.target.checked)}/> Mobile LOD</label>
   <a className="btn btn-outline" href={`/api/murti-preview?deity=${deity}&lod=${mobile?'mobile':'desktop'}`} download={`${deity}-painted-${mobile?'mobile':'desktop'}.glb`}>Download GLB</a>
   <a className="text-button" href={`/?deity=${deity}`}>Back to temple</a>
  </nav>
 </main>;
}
