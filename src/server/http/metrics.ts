import {requestConsent} from '@/server/security/consent';
import 'server-only';
import {integrations} from '@/config/server';
import {parseMetric} from '@/integrations/monitoring/metrics';
import {sameOrigin,boundedJson,noStore,allowRequest} from '@/server/security/request-security';
import {recordMetric} from '@/server/repositories/metrics';

export async function POST(request:Request){
 if(!integrations.metrics)return Response.json({enabled:false},{status:404,headers:noStore});
 if(!sameOrigin(request))return Response.json({error:'Invalid origin'},{status:403,headers:noStore});
 const consent=requestConsent(request);
 if(!consent?.diagnostics)return Response.json({error:'Consent required'},{status:403,headers:noStore});
 if(!allowRequest('metrics',1200))return Response.json({error:'Try again later'},{status:429,headers:noStore});
 try{const metric=parseMetric(await boundedJson(request,256));if(!metric)return Response.json({error:'Invalid metric'},{status:400,headers:noStore});await recordMetric(metric);
  return Response.json({accepted:true},{status:202,headers:noStore});
 }catch{return Response.json({error:'Metrics unavailable'},{status:503,headers:noStore});}
}
