import {requestConsent} from '@/server/security/consent';
import 'server-only';
import {integrations} from '@/config/server';
import {diagnosticCodes,type DiagnosticCode} from '@/integrations/monitoring/diagnostics';
import {allowRequest,boundedJson,noStore,sameOrigin} from '@/server/security/request-security';
import {reportServerDiagnostic} from '@/integrations/monitoring/server/sentry';

export async function POST(request:Request){
 if(!integrations.monitoring)return Response.json({enabled:false},{status:404,headers:noStore});
 if(!sameOrigin(request))return Response.json({error:'Invalid origin'},{status:403,headers:noStore});
 const consent=requestConsent(request);
 if(!consent?.diagnostics)return Response.json({error:'Consent required'},{status:403,headers:noStore});
 if(!allowRequest('diagnostics',120))return Response.json({error:'Try again later'},{status:429,headers:noStore});
 try{const body=await boundedJson(request,128);if(!body||typeof body!=='object'||Object.keys(body).some(k=>k!=='code')||!diagnosticCodes.includes((body as {code:DiagnosticCode}).code))throw Error();await reportServerDiagnostic((body as {code:DiagnosticCode}).code);return Response.json({accepted:true},{status:202,headers:noStore});}catch{return Response.json({error:'Invalid diagnostic'},{status:400,headers:noStore});}
}
