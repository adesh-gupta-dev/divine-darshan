'use client';
import {useEffect} from 'react';
import {analyticsEligible} from '@/integrations/analytics/events';
import {diagnosticCodes,type DiagnosticCode} from '@/integrations/monitoring/diagnostics';

export function Diagnostics({monitoring,metrics}:{monitoring:boolean;metrics:boolean}){
 useEffect(()=>{
  let active=true;const sent=new Set<string>(),category=()=>analyticsEligible(location.pathname)?'information':'experience';
  const report=(code:DiagnosticCode)=>{if(!active||!monitoring||sent.has(code))return;sent.add(code);void fetch('/api/diagnostics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code}),keepalive:true}).catch(()=>{});};
  const error=(event:Event)=>report(event.target instanceof HTMLImageElement||event.target instanceof HTMLScriptElement?'asset_load_failed':'runtime_error');
  const rejection=()=>report('unhandled_rejection'),context=()=>report('webgl_context_lost'),custom=(event:Event)=>{const code=(event as CustomEvent).detail?.code;if(diagnosticCodes.includes(code))report(code);};
  window.addEventListener('error',error,true);window.addEventListener('unhandledrejection',rejection);document.addEventListener('webglcontextlost',context,true);window.addEventListener('dd:diagnostic',custom);
  const send=(metric:{name:string;value:number})=>{if(active&&metrics)void fetch('/api/metrics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({metric:metric.name,value:metric.value,category:category()}),keepalive:true}).catch(()=>{});if(metric.name==='LCP'&&metric.value>4000||metric.name==='INP'&&metric.value>500||metric.name==='CLS'&&metric.value>.25)report('performance_slow');};
  if(metrics||monitoring)void import('web-vitals').then(({onLCP,onINP,onCLS,onTTFB})=>{if(!active)return;onLCP(send);onINP(send);onCLS(send);onTTFB(send);});
  let observer:PerformanceObserver|undefined;
  if(metrics&&typeof PerformanceObserver!=='undefined'){try{observer=new PerformanceObserver(list=>{for(const entry of list.getEntries())if(/\.glb(?:\?|$)/.test(entry.name))send({name:'model_load',value:Math.round(entry.duration/10)*10});});observer.observe({type:'resource',buffered:true});}catch{}}
  const action=(event:Event)=>{const name=(event as CustomEvent).detail?.name;if(name==='share'||name==='language_change')send({name,value:0});};window.addEventListener('dd:public-event',action);
  return()=>{active=false;observer?.disconnect();window.removeEventListener('error',error,true);window.removeEventListener('unhandledrejection',rejection);document.removeEventListener('webglcontextlost',context,true);window.removeEventListener('dd:diagnostic',custom);window.removeEventListener('dd:public-event',action);};
 },[monitoring,metrics]);return null;
}
