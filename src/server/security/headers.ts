import 'server-only';
import {integrations,siteConfig} from '@/config/server';
import {recordingEligible} from '@/integrations/analytics/events';

export function securityHeaders(path:string,production=true){
 const recording=integrations.clarity&&recordingEligible(path),localScripts=production?"'self' 'unsafe-inline' 'wasm-unsafe-eval'":"'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'";
 const csp=["default-src 'self'",`script-src ${localScripts}${recording?' https://www.clarity.ms https://scripts.clarity.ms':''}`,"style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:"+(recording?' https://*.clarity.ms':''),"font-src 'self'","media-src 'self' blob:","connect-src 'self' blob:"+(!production?' ws: wss:':'')+(recording?' https://*.clarity.ms https://*.bing.com':''),"worker-src 'self' blob:","frame-src 'self'","object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'"].join('; ');
 return {'Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=(), browsing-topics=()','Cross-Origin-Opener-Policy':'same-origin',...(siteConfig.indexable?{}:{'X-Robots-Tag':'noindex, follow'})};
}
