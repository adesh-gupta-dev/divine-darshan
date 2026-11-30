'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {getDeity,type DeityId} from '@/features/deities/domain/deities';
import {steps as shivaSteps,shrineSteps} from '@/content/pooja-guides';

const storageKey='divine-darshan-progress-v1';
const keyFor=(id:DeityId)=>id==='shiva'?storageKey:storageKey+'-'+id;
function cloudEnabled(){try{return localStorage.getItem('dd-cloud-progress')==='true';}catch{return false;}}

export function useGuideProgress(deityId:DeityId,initialDeity:DeityId,stepCount:number){
 const [cloudProgress,setCloudProgress]=useState(false),[step,setStep]=useState(0),[completed,setCompleted]=useState(false),[storage,setStorage]=useState('local');
 const initialStepCount=useRef(stepCount),initialKey=useRef(keyFor(initialDeity)),saveQueue=useRef<Promise<unknown>>(Promise.resolve());
 useEffect(()=>{
  let live=true;setCloudProgress(cloudEnabled());
  try{const saved=JSON.parse(localStorage.getItem(initialKey.current)||'null');if(saved&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<initialStepCount.current){setStep(saved.step);setCompleted(!!saved.completed&&saved.step===initialStepCount.current-1);}}catch{}
  (cloudEnabled()?fetch('/api/progress',{cache:'no-store',headers:{'X-DD-Progress':'enabled'}}):Promise.resolve(Response.json({storage:'local'}))).then(response=>response.json()).then(data=>{if(live)setStorage(data.storage==='database'?'database':'local');}).catch(()=>{});
  return()=>{live=false;};
 },[]);
 const save=useCallback((next:number,complete:boolean)=>{
  setStep(next);setCompleted(complete);try{localStorage.setItem(keyFor(deityId),JSON.stringify({step:next,completed:complete}));}catch{}
  if(deityId!=='shiva'||!cloudEnabled())return;
  saveQueue.current=saveQueue.current.catch(()=>{}).then(()=>fetch('/api/progress',{method:'PUT',headers:{'Content-Type':'application/json','X-DD-Progress':'enabled'},body:JSON.stringify({step:next,completed:complete})})).then(response=>{if(!response.ok)setStorage('local');}).catch(()=>setStorage('local'));
 },[deityId]);
 const restoreGuide=useCallback((id:DeityId)=>{
  setStep(0);setCompleted(false);
  try{const saved=JSON.parse(localStorage.getItem(keyFor(id))||'null'),length=id==='shiva'?shivaSteps.length:shrineSteps(getDeity(id)).length;if(saved&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<length){setStep(saved.step);setCompleted(!!saved.completed&&saved.step===length-1);}}catch{}
 },[]);
 const toggleCloudProgress=useCallback(async(enabled:boolean)=>{
  setCloudProgress(enabled);try{if(enabled)localStorage.setItem('dd-cloud-progress','true');else localStorage.removeItem('dd-cloud-progress');}catch{}
  if(enabled){try{const response=await fetch('/api/progress',{headers:{'X-DD-Progress':'enabled'}});setStorage(response.ok?'database':'local');}catch{setStorage('local');}}
  else{await fetch('/api/progress',{method:'DELETE'}).catch(()=>{});setStorage('local');}
 },[]);
 return {step,completed,storage,cloudProgress,save,restoreGuide,toggleCloudProgress};
}
