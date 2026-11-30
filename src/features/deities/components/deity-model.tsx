'use client';
import {memo,useMemo} from 'react';
import * as THREE from 'three';
import type {Deity} from '@/features/deities/domain/deities';
import type {Point3} from '@/lib/three/types';

const gold='#c79b50',dark='#29211c';
function Material({color=gold}:{color?:string}){return <meshStandardMaterial color={color} roughness={.46} metalness={color===gold?.65:.23}/>;}
function Ellipsoid({p,s,color=gold}:{p:Point3;s:Point3;color?:string}){return <mesh position={p} scale={s} castShadow><sphereGeometry args={[1,20,14]}/><Material color={color}/></mesh>;}
function Rod({from,to,r=.06,color=gold}:{from:Point3;to:Point3;r?:number;color?:string}){
  const [fx,fy,fz]=from,[tx,ty,tz]=to;
  const {mid,rotation,length}=useMemo(()=>{const a=new THREE.Vector3(fx,fy,fz),b=new THREE.Vector3(tx,ty,tz),v=b.clone().sub(a);return {mid:a.add(b).multiplyScalar(.5),rotation:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()),length:v.length()};},[fx,fy,fz,tx,ty,tz]);
  return <mesh position={mid} quaternion={rotation} castShadow><cylinderGeometry args={[r,r,length,12]}/><Material color={color}/></mesh>;
}
function CurvedRod({points,r=.035,color=gold}:{points:Point3[];r?:number;color?:string}){
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points]);
  return <mesh castShadow><tubeGeometry args={[curve,32,r,10,false]}/><Material color={color}/></mesh>;
}
function Crown(){return <group>
  <mesh position={[0,2.13,0]}><cylinderGeometry args={[.19,.34,.42,12]}/><Material/></mesh>
  <mesh position={[0,2.38,0]}><coneGeometry args={[.16,.25,12]}/><Material/></mesh>
  <mesh position={[0,1.98,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.31,.035,8,24]}/><Material/></mesh>
  <Ellipsoid p={[0,2.48,0]} s={[.06,.07,.06]}/>
  <Ellipsoid p={[0,2.1,.245]} s={[.065,.085,.03]} color="#a03e31"/>
</group>;}
function Lotus({p,size=.3}:{p:Point3;size?:number}){return <group position={p}>
  {Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return <group key={i} rotation={[0,a,0]}><Ellipsoid p={[0,.035,size*.58]} s={[size*.37,size*.18,size*.70]} color={i%2?'#b45d70':'#d78a94'}/></group>;})}
  <Ellipsoid p={[0,.06,0]} s={[size*.45,size*.18,size*.45]} color="#d9ae55"/>
</group>;}
function Mace({x,y=1.2,z=.15}:{x:number;y?:number;z?:number}){return <group><Rod from={[x,.05,z]} to={[x,y,z]} r={.045}/><Ellipsoid p={[x,y+.09,z]} s={[.20,.25,.20]}/><mesh position={[x,y+.29,z]}><coneGeometry args={[.11,.14,12]}/><Material/></mesh></group>;}
function Trident(){return <group>
  <Rod from={[1.08,.1,0]} to={[1.08,2.35,0]} r={.027}/>
  {[-1,0,1].map(i=><group key={i}><CurvedRod points={[[1.08,2.05,0],[1.08+i*.18,2.15,0],[1.08+i*.2,2.39,0]]} r={.025}/><mesh position={[1.08+i*.2,2.45,0]}><coneGeometry args={[.05,.17,10]}/><Material/></mesh></group>)}
</group>;}
function Face({deity,chandan}:{deity:Deity;chandan:boolean}){
 const elephant=deity.id==='ganesh',monkey=deity.id==='hanuman';
 return <group>
  <Ellipsoid p={[0,1.79,0]} s={[elephant?.36:.27,.34,.265]} color={deity.color}/>
  {[-1,1].map(side=><group key={side}>
    <Ellipsoid p={[side*(elephant?.43:.28),1.8,0]} s={[elephant?.25:.08,elephant?.32:.115,.075]} color={deity.color}/>
    <Ellipsoid p={[side*(elephant?.16:.105),1.85,.246]} s={[.042,.018,.016]} color={dark}/>
    <Rod from={[side*.065,1.74,.26]} to={[side*.15,1.75,.245]} r={.009} color={dark}/>
  </group>)}
  {elephant?<><CurvedRod points={[[0,1.74,.23],[0,1.50,.40],[-.03,1.29,.48],[.10,1.19,.48],[.23,1.26,.44]]} r={.095} color={deity.color}/>{[-1,1].map(side=><mesh key={side} position={[side*.22,1.53,.30]} rotation={[0,0,side*.5]}><coneGeometry args={[.045,side===1?.16:.25,12]}/><Material color="#e6d3ab"/></mesh>)}</>
   :monkey?<><Ellipsoid p={[0,1.67,.265]} s={[.20,.14,.13]} color="#cda27c"/><Ellipsoid p={[0,1.76,.36]} s={[.065,.045,.04]} color={dark}/></>
   :<><Ellipsoid p={[0,1.76,.26]} s={[.035,.065,.045]} color={deity.color}/><Rod from={[-.06,1.66,.245]} to={[.06,1.66,.245]} r={.009} color="#7f4539"/></>}
  <mesh position={[0,1.96,.267]}><boxGeometry args={[.025,.12,.012]}/><Material color={chandan?'#e4bd7d':'#e4d6ad'}/></mesh>
  <Ellipsoid p={[0,1.93,.279]} s={[chandan?.045:.022,.025,.012]} color={chandan?'#d1a468':'#ac3b2c'}/>
 </group>;
}
function Arm({side,y=1.45,hand,color}:{side:number;y?:number;hand:Point3;color:string}){
 const elbow:Point3=[side*.52,y-.16,.04];
 return <><Rod from={[side*.29,y,0]} to={elbow} r={.085} color={color}/><Rod from={elbow} to={hand} r={.075} color={color}/><Ellipsoid p={hand} s={[.085,.11,.065]} color={color}/><Ellipsoid p={[hand[0],hand[1]-.08,hand[2]]} s={[.09,.035,.08]}/></>;
}
function Lion(){return <group position={[-.78,.2,.45]} scale={.6}>
  <Ellipsoid p={[0,.2,0]} s={[.43,.26,.56]} color="#a47a3b"/><Ellipsoid p={[0,.45,.42]} s={[.37,.4,.25]} color="#6e4725"/><Ellipsoid p={[0,.44,.6]} s={[.25,.25,.14]} color="#c29a57"/>
  {[-1,1].map(x=><group key={x}><Ellipsoid p={[x*.1,.49,.73]} s={[.027,.027,.016]} color={dark}/><Ellipsoid p={[x*.3,.05,.4]} s={[.16,.1,.3]} color="#b88a47"/></group>)}<Ellipsoid p={[0,.36,.75]} s={[.08,.055,.04]} color={dark}/>
</group>;}

function DeityModel({deity,chandan,onEnter}:{deity:Deity;chandan:boolean;onEnter:()=>void}){
 const {id,color,robe}=deity;const seated=id==='ganesh'||id==='lakshmi'||id==='durga';
 return <group name={`deity-${id}`} position={[0,.33,-.45]} onClick={e=>{e.stopPropagation();onEnter();}}>
  <mesh position={[0,.08,0]} receiveShadow><cylinderGeometry args={[1.12,1.22,.16,48]}/><Material color="#67513c"/></mesh>
  <mesh position={[0,1.36,-.31]}><torusGeometry args={[1.04,.035,8,64]}/><Material/></mesh>
  {id==='lakshmi'?<Lotus p={[0,.22,0]} size={.85}/>:null}
  <group position={[0,0,0]}>
    <mesh position={[0,.79,0]} castShadow><cylinderGeometry args={[.28,seated?.58:.37,.88,24]}/><Material color={robe}/></mesh>
    {seated?[-1,1].map(side=><Ellipsoid key={side} p={[side*.32,.38,.18]} s={[.40,.18,.3]} color={robe}/>):[-1,1].map(side=><group key={side}><Rod from={[side*.15,.72,0]} to={[side*(id==='krishna'?-.1:.16),.22,.03]} r={.10} color={robe}/><Ellipsoid p={[side*.16,.18,.15]} s={[.13,.07,.23]} color={color}/></group>)}
    <Ellipsoid p={[0,1.27,0]} s={[id==='ganesh'?.44:.33,.39,.24]} color={id==='ganesh'?color:robe}/>
    {id==='ganesh'&&<Ellipsoid p={[0,1.12,.12]} s={[.42,.35,.31]} color={color}/>}
    <Rod from={[0,1.48,0]} to={[0,1.63,0]} r={.12} color={color}/>
    <Face deity={deity} chandan={chandan}/><Crown/>
    <mesh position={[0,1.46,.22]} rotation={[.25,0,Math.PI]}><torusGeometry args={[.25,.035,8,24,Math.PI]}/><Material/></mesh>
    <Ellipsoid p={[0,1.19,.265]} s={[.06,.08,.025]}/>
    <Rod from={[-.24,.81,.22]} to={[.24,.81,.22]} r={.035}/>
    {id==='krishna'?<>
      <Arm side={-1} hand={[-.17,1.65,.45]} color={color}/><Arm side={1} hand={[.43,1.58,.45]} color={color}/>
      <Rod from={[-.42,1.7,.44]} to={[.67,1.53,.44]} r={.025}/>
      <Rod from={[.11,2.35,0]} to={[.31,2.73,0]} r={.012} color="#5e733f"/>
      <Ellipsoid p={[.29,2.66,0]} s={[.12,.2,.018]} color="#3c7c6c"/><Ellipsoid p={[.29,2.67,.021]} s={[.055,.08,.015]} color="#315683"/><Ellipsoid p={[.29,2.67,.04]} s={[.018,.03,.012]}/>
    </>:<><Arm side={-1} hand={[-.61,1.20,.30]} color={color}/><Arm side={1} hand={[.61,1.48,.24]} color={color}/></>}
    {(id==='vishnu'||id==='lakshmi'||id==='ganesh')&&<><Arm side={-1} y={1.48} hand={[-.73,1.94,-.02]} color={color}/><Arm side={1} y={1.48} hand={[.73,1.94,-.02]} color={color}/></>}
    {id==='vishnu'&&<>
      <mesh position={[.73,2.16,0]}><torusGeometry args={[.19,.033,8,32]}/><Material/></mesh>
      <Ellipsoid p={[-.73,2.15,0]} s={[.12,.20,.10]} color="#ece0bf"/><mesh position={[-.73,2.34,0]}><coneGeometry args={[.08,.16,12]}/><Material color="#ece0bf"/></mesh>
      <Mace x={-.8} y={.77} z={.33}/><Lotus p={[.61,1.57,.25]} size={.19}/>
    </>}
    {id==='ganesh'&&<><mesh position={[-.61,1.32,.32]}><coneGeometry args={[.10,.18,16]}/><Material color="#e8bd64"/></mesh><Rod from={[-.73,1.9,0]} to={[-.73,2.27,0]} r={.025}/><mesh position={[-.73,2.26,0]} rotation={[0,0,.35]}><boxGeometry args={[.22,.13,.06]}/><Material/></mesh><Lotus p={[.73,2.05,0]} size={.17}/></>}
    {id==='lakshmi'&&<><Lotus p={[-.73,2.05,0]} size={.23}/><Lotus p={[.73,2.05,0]} size={.23}/>{[0,1,2,3].map(i=><mesh key={i} position={[-.61,1.1-i*.14,.33]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.055,.055,.015,12]}/><Material/></mesh>)}</>}
    {id==='durga'&&<>
      {[-1,1].flatMap(side=>[0,1,2].map(i=><Arm key={`${side}-${i}`} side={side} y={1.49} hand={[side*(.84+i*.12),1.1+i*.43,-.08]} color={color}/>))}
      <Trident/><Lotus p={[-1.08,2.1,-.07]} size={.17}/><mesh position={[-.95,1.75,0]}><torusGeometry args={[.15,.027,8,24]}/><Material/></mesh>
    </>}
    {id==='hanuman'&&<><Mace x={.81} y={1.25} z={.17}/><CurvedRod points={[[-.2,.4,-.12],[-.74,.65,-.14],[-.93,1.37,-.15],[-.89,2.02,-.1],[-.65,2.17,-.08]]} r={.052} color={color}/><Ellipsoid p={[-.65,2.17,-.08]} s={[.075,.1,.075]} color={color}/></>}
    {id==='ram'&&<><CurvedRod points={[[-.75,.25,.2],[-1.02,1.26,.2],[-.75,2.27,.2]]} r={.035}/><Rod from={[-.75,.25,.2]} to={[-.75,2.27,.2]} r={.008} color="#d9c79c"/><Rod from={[.66,.35,.26]} to={[.66,2.1,.26]} r={.015}/><mesh position={[.66,2.17,.26]}><coneGeometry args={[.055,.16,8]}/><Material/></mesh></>}
  </group>
  {id==='durga'&&<Lion/>}
 </group>;
}
export default memo(DeityModel);
