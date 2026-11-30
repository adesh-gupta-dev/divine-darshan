'use client';
import {useEffect,useReducer,useRef} from 'react';
import {deities,type DeityId} from '@/features/deities/domain/deities';
import {initialRitualState,ritualReducer,parseRitualState,type RitualState} from '@/features/pooja/domain/ritual-state';

export function useShrineRitualState(initialDeity:DeityId,deityId:DeityId){
 const [ritualState,dispatch]=useReducer(ritualReducer,initialRitualState);
 const shrineCache=useRef<Partial<Record<DeityId,RitualState>>>({}),restoring=useRef(false);
 useEffect(()=>{
  try{const raw=JSON.parse(sessionStorage.getItem('dd-ritual-state-v1')??'{}');for(const deity of deities){const state=parseRitualState(raw[deity.id]);if(state)shrineCache.current[deity.id]=state;}if(shrineCache.current[initialDeity]){restoring.current=true;dispatch({type:'restore',state:shrineCache.current[initialDeity]!});}}catch{}
 },[initialDeity]);
 useEffect(()=>{
  if(restoring.current){restoring.current=false;return;}
  try{shrineCache.current[deityId]=ritualReducer(ritualState,{type:'leave'});sessionStorage.setItem('dd-ritual-state-v1',JSON.stringify(shrineCache.current));}catch{}
 },[ritualState,deityId]);
 return {ritualState,dispatch,shrineCache};
}
