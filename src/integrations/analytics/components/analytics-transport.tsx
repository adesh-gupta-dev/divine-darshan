'use client';
import {useEffect,type RefObject} from 'react';
import {analyticsEligible,safeAnalyticsEvent} from '@/integrations/analytics/events';

export function AnalyticsTransport({enabled,pathname,frame}:{enabled:boolean;pathname:string;frame:RefObject<HTMLIFrameElement|null>}){
 useEffect(()=>{
  if(!enabled)return;
  const send=(name:unknown,fields:Record<string,unknown>={})=>{if(!analyticsEligible(location.pathname,location.search,location.hash))return;const event=safeAnalyticsEvent(name,location.pathname,fields);if(event)frame.current?.contentWindow?.postMessage({type:'dd:analytics',event},'*');};
  const onEvent=(event:Event)=>{const detail=(event as CustomEvent).detail;send(detail?.name,detail?.fields);};
  let viewSent=false;const onReady=(event:MessageEvent)=>{if(event.source===frame.current?.contentWindow&&event.data?.type==='dd:ready'&&!viewSent){viewSent=true;send('page_view');send('application_load',{load_bucket:performance.now()<=2500?'fast':performance.now()<=4000?'moderate':'slow'});}};
  const click=(event:MouseEvent)=>{const a=(event.target as Element)?.closest?.('a');if(!a)return;const u=new URL(a.href,location.href);send(u.origin===location.origin?'navigation':'outbound_link',{destination:u.origin===location.origin?'public_information':'external'});};
  let started=performance.now();const engagement=()=>{if(document.hidden)send('session_engagement',{engagement_time_msec:performance.now()-started});else started=performance.now();};
  window.addEventListener('message',onReady);window.addEventListener('dd:public-event',onEvent);document.addEventListener('click',click);document.addEventListener('visibilitychange',engagement);
  return()=>{window.removeEventListener('message',onReady);window.removeEventListener('dd:public-event',onEvent);document.removeEventListener('click',click);document.removeEventListener('visibilitychange',engagement);};
 },[enabled,pathname,frame]);

 return enabled&&<iframe key={pathname} ref={frame} src="/api/analytics-frame" onLoad={()=>frame.current?.contentWindow?.postMessage({type:'dd:hello'},'*')} sandbox="allow-scripts" referrerPolicy="no-referrer" title="Optional page analytics" aria-hidden="true" tabIndex={-1} className="analytics-frame"/>;
}
