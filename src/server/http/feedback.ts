import {parseFeedback} from '@/features/feedback/lib/validation';
import {deliverFeedback} from '@/server/services/feedback-delivery';
import 'server-only';
import {integrations} from '@/config/server';
import {boundedJson,noStore,allowRequest,sameOrigin} from '@/server/security/request-security';

export async function POST(request:Request){
 if(!integrations.feedback)return Response.json({enabled:false},{status:503,headers:noStore});
 if(!sameOrigin(request))return Response.json({error:'Invalid origin'},{status:403,headers:noStore});
 if(!allowRequest('feedback',20))return Response.json({error:'Try again later'},{status:429,headers:noStore});
 try{const body=parseFeedback(await boundedJson(request,2048));if(!body)return Response.json({error:'Invalid feedback'},{status:400,headers:noStore});if(body.honeypot)return Response.json({accepted:true},{status:202,headers:noStore});
 const accepted=await deliverFeedback(body);return Response.json({accepted},{status:accepted?202:503,headers:noStore});
 }catch{return Response.json({error:'Feedback unavailable'},{status:503,headers:noStore});}
}
