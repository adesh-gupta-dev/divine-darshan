'use client';
import {useCallback,useMemo} from 'react';
import * as THREE from 'three';
import {SHIVA,shivaProfile} from '@/features/deities/domain/shiva-layout';

const vertexShader=`
 varying vec3 vWorld;
 varying vec3 vNormalWorld;
 varying vec2 vUv;
 #include <fog_pars_vertex>
 void main(){
  vec4 world=modelMatrix*vec4(position,1.0);
  vec4 mvPosition=viewMatrix*world;
  vWorld=world.xyz;
  vNormalWorld=normalize(mat3(modelMatrix)*normal);
  vUv=uv;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }
`;
const fragmentHeader=`
 uniform float uTime;
 uniform vec3 uImpact;
 uniform vec2 uCenter;
 uniform vec2 uHeight;
 varying vec3 vWorld;
 varying vec3 vNormalWorld;
 varying vec2 vUv;
 #include <fog_pars_fragment>
`;
const surfaceFragment=fragmentHeader+`
 void main(){
  // Follow the actual impact height; the stone remains visible between rivulets.
  if(vWorld.y>uImpact.y+0.018)discard;
  vec2 radial=vWorld.xz-uCenter;
  float angle=atan(radial.x,radial.y);
  float height=(vWorld.y-uHeight.x)/(uHeight.y-uHeight.x);
  float lane=angle*7.0+sin(angle*3.0)*0.7+sin(height*9.0-uTime*0.7)*0.045;
  float rivulet=pow(max(0.0,cos(lane)),36.0);
  float fine=pow(max(0.0,cos(angle*19.0+sin(height*12.0)*0.2)),72.0);
  // Increasing phase moves the highlights down the dome and vertical body.
  float pulse=0.5+0.5*sin(height*48.0+uTime*8.0+angle*4.0);
  float glint=pow(pulse,5.0);
  vec3 viewDirection=normalize(cameraPosition-vWorld);
  float fresnel=pow(1.0-abs(dot(normalize(vNormalWorld),viewDirection)),3.0);
  vec3 color=mix(vec3(0.42,0.59,0.61),vec3(0.90,0.95,0.91),glint*0.65+fresnel*0.35);
  float alpha=0.025+rivulet*(0.23+glint*0.30)+fine*(0.035+pulse*0.07)+fresnel*0.035;
  gl_FragColor=vec4(color,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }
`;
const basinFragment=fragmentHeader+`
 void main(){
  float radius=length(vWorld.xz-uCenter);
  float ring=pow(0.5+0.5*sin(radius*62.0-uTime*7.0),9.0);
  float edge=smoothstep(0.53,0.61,radius)*(1.0-smoothstep(0.85,0.96,radius));
  gl_FragColor=vec4(mix(vec3(0.40,0.56,0.57),vec3(0.83,0.91,0.87),ring),edge*(0.045+ring*0.16));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }
`;
const drainFragment=fragmentHeader+`
 void main(){
  float pulse=pow(0.5+0.5*sin(vUv.x*65.0-uTime*10.0),4.0);
  gl_FragColor=vec4(mix(vec3(0.46,0.63,0.65),vec3(0.86,0.94,0.91),pulse),0.24+pulse*0.25);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }
`;

/** Three small static meshes; only shared shader uniforms change each frame. */
export function ShivlingWaterSurface({time,impact,low}:{time:THREE.IUniform<number>;impact:THREE.IUniform<THREE.Vector3>;low:boolean}){
 const profile=useMemo(()=>shivaProfile(.009).map(([radius,y])=>new THREE.Vector2(radius,y)),[]);
 const uniforms=useMemo(()=>({
  ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
  uTime:time,uImpact:impact,
  uCenter:{value:new THREE.Vector2(SHIVA.origin[0],SHIVA.origin[2])},
  uHeight:{value:new THREE.Vector2(SHIVA.bodyBottom,SHIVA.crown)},
 }),[time,impact]);
 // R3F retains its own uniform objects and copies scalar values when applying
 // props. Update each material's actual scalar just before its GPU upload.
 const syncTime=useCallback<THREE.Object3D['onBeforeRender']>((_renderer,_scene,_camera,_geometry,material)=>{
  (material as THREE.ShaderMaterial).uniforms.uTime.value=time.value;
 },[time]);
 const drain=useMemo(()=>new THREE.CatmullRomCurve3([
  new THREE.Vector3(.54,SHIVA.basin+.014,SHIVA.origin[2]),
  new THREE.Vector3(1.12,SHIVA.basin+.009,SHIVA.origin[2]),
  new THREE.Vector3(...SHIVA.drainEnd).add(new THREE.Vector3(0,.008,0)),
 ]),[]);
 return <group name="shivling-surface-water">
  <mesh name="shivling-water-rivulets" position={[SHIVA.origin[0],0,SHIVA.origin[2]]} onBeforeRender={syncTime}>
   <latheGeometry args={[profile,low?40:72]}/>
   <shaderMaterial vertexShader={vertexShader} fragmentShader={surfaceFragment} uniforms={uniforms} transparent depthWrite={false} fog/>
  </mesh>
  <mesh name="abhishek-basin-ripples" position={[SHIVA.origin[0],SHIVA.basin+.017,SHIVA.origin[2]]} rotation={[-Math.PI/2,0,0]} onBeforeRender={syncTime}>
   <ringGeometry args={[.53,.96,low?40:72]}/>
   <shaderMaterial vertexShader={vertexShader} fragmentShader={basinFragment} uniforms={uniforms} transparent depthWrite={false} fog/>
  </mesh>
  <mesh name="abhishek-drain-flow" onBeforeRender={syncTime}>
   <tubeGeometry args={[drain,low?16:24,.014,6,false]}/>
   <shaderMaterial vertexShader={vertexShader} fragmentShader={drainFragment} uniforms={uniforms} transparent depthWrite={false} fog/>
  </mesh>
 </group>;
}
