'use client';
import {useEffect,type RefObject} from 'react';
import type {PublicIntegrations} from '@/config/public';
import {analyticsEligible,recordingEligible} from '@/integrations/analytics/events';

declare global{interface Window{clarity?:((...args:unknown[])=>void)&{q?:unknown[][]};}}

export function useClarityRecording({ready,allowed,config,pathname,recording}:{ready:boolean;allowed:boolean|undefined;config:PublicIntegrations;pathname:string;recording:RefObject<boolean>}){
 useEffect(()=>{
  if(!ready||!allowed||!config.clarity||!recordingEligible(pathname,location.search,location.hash))return;
  if(document.referrer){try{const u=new URL(document.referrer);if(u.origin!==location.origin||!analyticsEligible(u.pathname,u.search,u.hash))return;}catch{return;}}
  const script=document.createElement('script');script.src=`https://www.clarity.ms/tag/${config.clarityId}`;script.async=true;script.referrerPolicy='no-referrer';
  const clarity:NonNullable<Window['clarity']>=(...args:unknown[])=>{(clarity.q??=[]).push(args);};window.clarity=clarity;clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});recording.current=true;document.head.appendChild(script);
  // Every link in the informational shell uses document navigation. Protect
  // programmatic history changes too, so recording cannot follow a shrine SPA.
  const push=history.pushState.bind(history),replace=history.replaceState.bind(history);
  const guard=(original:typeof history.pushState)=>(data:unknown,unused:string,url?:string|URL|null)=>{if(url&&new URL(String(url),location.href).href!==location.href){location.assign(new URL(String(url),location.href));return;}original(data,unused,url);};
  history.pushState=guard(push);history.replaceState=guard(replace);
  return()=>{script.remove();history.pushState=push;history.replaceState=replace;if(recording.current&&!recordingEligible(location.pathname,location.search,location.hash))location.replace(location.href);};
 },[ready,allowed,config.clarity,config.clarityId,pathname,recording]);

}
