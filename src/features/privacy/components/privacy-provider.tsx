'use client';
import {AnalyticsTransport} from '@/integrations/analytics/components/analytics-transport';
import {useClarityRecording} from '@/integrations/analytics/use-clarity-recording';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import type {PublicIntegrations} from '@/config/public';
import {analyticsEligible} from '@/integrations/analytics/events';
import {parseConsent,emptyConsent,CONSENT_DAYS,type Consent} from '@/features/privacy/lib/consent';
import {Diagnostics} from '@/integrations/monitoring/components/site-diagnostics';

type PrivacyContextValue={consent:Consent|null;ready:boolean;config:PublicIntegrations;update:(value:Pick<Consent,'analytics'|'recording'|'diagnostics'>)=>void};
const PrivacyContext=createContext<PrivacyContextValue|null>(null);
export function usePrivacy(){const value=useContext(PrivacyContext);if(!value)throw Error('Privacy provider is missing');return value;}
export function PrivacyProvider({config,children}:{config:PublicIntegrations;children:React.ReactNode}){
 const pathname=usePathname(),[consent,setConsent]=useState<Consent|null>(null),[ready,setReady]=useState(false),[eligible,setEligible]=useState(false),frame=useRef<HTMLIFrameElement>(null),recording=useRef(false);
 useEffect(()=>{const read=()=>{let next=null;try{next=parseConsent(localStorage.getItem('dd-consent-v1'));}catch{}if(recording.current&&!next?.recording)location.replace(location.pathname);if(!next?.analytics&&frame.current)frame.current.src='about:blank';setConsent(next);setReady(true);};read();window.addEventListener('storage',read);window.addEventListener('focus',read);return()=>{window.removeEventListener('storage',read);window.removeEventListener('focus',read);};},[]);
 useEffect(()=>{setEligible(analyticsEligible(pathname,location.search,location.hash));},[pathname]);
 function update(value:Pick<Consent,'analytics'|'recording'|'diagnostics'>){
  const next={...emptyConsent(),...value};try{localStorage.setItem('dd-consent-v1',JSON.stringify(next));}catch{}
  document.cookie=`dd_consent=${encodeURIComponent(JSON.stringify(next))}; Path=/; Max-Age=${CONSENT_DAYS*86400}; SameSite=Strict${location.protocol==='https:'?'; Secure':''}`;
  if(!value.analytics||!value.recording){for(const raw of document.cookie.split(';')){const name=raw.trim().split('=')[0];if(/^(_ga|_gid|_gat|_clck|_clsk)/.test(name)){document.cookie=`${name}=; Max-Age=0; Path=/`;const parts=location.hostname.split('.');for(let i=0;i<parts.length-1;i++)document.cookie=`${name}=; Max-Age=0; Path=/; Domain=.${parts.slice(i).join('.')}`;}}}
  if(!value.analytics&&frame.current)frame.current.src='about:blank';setConsent(next);
  if(recording.current&&!value.recording)location.replace(location.pathname);
 }
 const enabled=ready&&eligible&&consent?.analytics&&config.analytics;
 useClarityRecording({ready,allowed:consent?.recording,config,pathname,recording});
 return <PrivacyContext.Provider value={{config,consent,ready,update}}>{children}<AnalyticsTransport enabled={!!enabled} pathname={pathname} frame={frame}/>{ready&&consent?.diagnostics&&(config.monitoring||config.metrics)&&<Diagnostics monitoring={config.monitoring} metrics={config.metrics}/>}</PrivacyContext.Provider>;
}
