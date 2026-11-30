'use client';
import {useEffect,useState} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

export function useRitualReflections(){
 const {gl,invalidate}=useThree(),[environment,setEnvironment]=useState<THREE.Texture|null>(null);
 useEffect(()=>{
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d')!,gradient=ctx.createLinearGradient(0,0,0,128);
  gradient.addColorStop(0,'#ddc59c');gradient.addColorStop(.45,'#9b7850');gradient.addColorStop(1,'#32241a');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,128);
  ctx.filter='blur(7px)';ctx.fillStyle='#fff0d0';ctx.fillRect(32,31,36,45);ctx.fillRect(172,27,46,38);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.mapping=THREE.EquirectangularReflectionMapping;
  const generator=new THREE.PMREMGenerator(gl),target=generator.fromEquirectangular(texture);texture.dispose();generator.dispose();setEnvironment(target.texture);gl.shadowMap.needsUpdate=true;invalidate();
  return()=>target.dispose();
 },[gl,invalidate]);
 return environment;
}

