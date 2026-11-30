import 'server-only';
import {randomUUID} from 'node:crypto';
import {integrations,privateConfig} from '@/config/server';
import {diagnosticCodes,type DiagnosticCode} from '@/integrations/monitoring/diagnostics';

// Intentionally send no request, URL, exception message, stack, user, IP,
// breadcrumbs, session, prayer text or shrine identifier to Sentry.
export async function reportServerDiagnostic(code:DiagnosticCode){
 if(!integrations.monitoring||!diagnosticCodes.includes(code))return false;
 const dsn=new URL(privateConfig.sentryDsn),eventId=randomUUID().replaceAll('-',''),project=dsn.pathname.slice(1);
 const envelope=[JSON.stringify({event_id:eventId,dsn:privateConfig.sentryDsn,sent_at:new Date().toISOString()}),JSON.stringify({type:'event'}),JSON.stringify({event_id:eventId,platform:'javascript',level:'error',logger:'divine-darshan',message:code,release:'divine-darshan@0.1.0',environment:'production',fingerprint:['divine-darshan',code],tags:{error_code:code}})].join('\n')+'\n';
 try{const response=await fetch(`https://${dsn.hostname}/api/${project}/envelope/`,{method:'POST',headers:{'Content-Type':'application/x-sentry-envelope'},body:envelope,signal:AbortSignal.timeout(4000),cache:'no-store'});return response.ok;}catch{return false;}
}
