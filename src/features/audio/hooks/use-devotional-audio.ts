'use client';
import {useCallback,useEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import type {DeityId} from '@/features/deities/domain/deities';
import {deityAudioPaths} from '@/features/audio/lib/deity-audio-paths';
import {setWaterVolume,disposeTempleAudio} from '@/features/audio/lib/temple-audio';

export function useDevotionalAudio(deityId:DeityId,volume:number,setMessage:Dispatch<SetStateAction<string>>){
 const audio=useRef<HTMLAudioElement>(null);
 const [audioAvailable,setAudioAvailable]=useState(false),[aartiAvailable,setAartiAvailable]=useState(false),[playing,setPlaying]=useState(false),[audioKind,setAudioKind]=useState<'mantra'|'aarti'>('mantra');
 useEffect(()=>()=>disposeTempleAudio(),[]);
 useEffect(()=>{
  const controller=new AbortController();audio.current?.pause();setPlaying(false);setAudioAvailable(false);setAartiAvailable(false);
  fetch('/api/audio?deity='+deityId,{cache:'no-store',signal:controller.signal}).then(response=>response.json()).then(data=>{if(controller.signal.aborted)return;setAudioAvailable(data.mantra===true);setAartiAvailable(data.aarti===true);}).catch(()=>{});
  return()=>controller.abort();
 },[deityId]);
 useEffect(()=>{setWaterVolume(volume);if(audio.current)audio.current.volume=volume;},[volume]);
 const play=useCallback((kind:'mantra'|'aarti')=>{
  const element=audio.current;if(!element)return;const available=kind==='mantra'?audioAvailable:aartiAvailable;
  if(!available){setMessage('An approved recording has not been installed yet.');return;}
  if(audioKind===kind&&playing){element.pause();return;}
  setAudioKind(kind);const source=deityAudioPaths(deityId)[kind];if(!element.src.endsWith(source))element.src=source;element.volume=volume;
  void element.play().catch(()=>setMessage('Audio could not be played.'));
 },[audioAvailable,aartiAvailable,audioKind,playing,deityId,volume,setMessage]);
 return {audio,audioAvailable,playing,audioKind,play,setPlaying};
}
