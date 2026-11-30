'use client';
import {useEffect,useState} from 'react';
import {useReducedMotion} from 'framer-motion';

export function useExperiencePreferences(){
 const reducedOS=useReducedMotion();
 const [reduced,setReduced]=useState(false),[low,setLow]=useState(false),[flat,setFlat]=useState(false),[webgl,setWebgl]=useState(false),[mounted,setMounted]=useState(false),[volume,setVolume]=useState(.55),[ready,setReady]=useState(false);
 useEffect(()=>{
  setMounted(true);
  try{const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2');setWebgl(!!gl);setLow(window.matchMedia('(max-width: 760px)').matches||!!(gl&&/swiftshader|llvmpipe|software/i.test(String(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)))));gl?.getExtension('WEBGL_lose_context')?.loseContext();}catch{}
 },[]);
 useEffect(()=>{
  try{const saved=JSON.parse(localStorage.getItem('dd-experience-v1')??'null');if(saved&&typeof saved==='object'){if(typeof saved.reduced==='boolean')setReduced(saved.reduced);if(typeof saved.flat==='boolean')setFlat(saved.flat);if(typeof saved.low==='boolean')setLow(saved.low);if(typeof saved.volume==='number'&&Number.isFinite(saved.volume)&&saved.volume>=0&&saved.volume<=1)setVolume(saved.volume);}}catch{}
  setReady(true);
 },[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('dd-experience-v1',JSON.stringify({reduced,flat,low,volume}));}catch{}},[ready,reduced,flat,low,volume]);
 return {reducedOS,motionOff:reduced||!!reducedOS,reduced,setReduced,low,setLow,flat,setFlat,volume,setVolume,webgl,mounted};
}
