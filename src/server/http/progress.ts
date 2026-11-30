import 'server-only';
import {NextRequest,NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {progressRepository} from '@/server/repositories/progress';
import {parseProgress} from '@/server/validation/progress';
import {allowRequest,boundedJson,noStore,sameOrigin} from '@/server/security/request-security';
import {reportServerDiagnostic} from '@/integrations/monitoring/server/sentry';

const cookie='dd_session';
function existing(req:NextRequest){const value=req.cookies.get(cookie)?.value;return value&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)?value:null;}
function response(req:NextRequest,id:string|null,data:unknown,status=200){const r=NextResponse.json(data,{status,headers:noStore});if(id)r.cookies.set(cookie,id,{httpOnly:true,sameSite:'strict',secure:req.nextUrl.protocol==='https:',path:'/',maxAge:60*60*24*90});return r;}
const optedIn=(req:NextRequest)=>req.headers.get('x-dd-progress')==='enabled';
export async function GET(req:NextRequest){
 const repository=progressRepository();if(!repository||!optedIn(req))return response(req,null,{storage:'local'});
 try{const id=existing(req)??randomUUID(),record=await repository.find(id);return response(req,id,{storage:'database',step:record?.step??0,completed:record?.completed??false});}catch{void reportServerDiagnostic('server_api_failed');return response(req,null,{storage:'unavailable'},503);}
}
export async function PUT(req:NextRequest){
 if(!sameOrigin(req))return response(req,null,{error:'Invalid origin'},403);
 if(!optedIn(req))return response(req,null,{error:'Server storage requires opt-in'},403);
 if(!allowRequest('progress',600))return response(req,null,{error:'Try again later'},429);
 let body:unknown;try{body=await boundedJson(req,128);}catch{return response(req,null,{error:'Invalid JSON'},400);}
 const value=parseProgress(body);if(!value)return response(req,null,{error:'Invalid progress'},400);
 try{const repository=progressRepository();if(!repository)return response(req,null,{storage:'local'});const id=existing(req)??randomUUID();await repository.save(id,value);return response(req,id,{storage:'database'});}catch{void reportServerDiagnostic('server_api_failed');return response(req,null,{storage:'unavailable'},503);}
}
export async function DELETE(req:NextRequest){
 if(!sameOrigin(req))return response(req,null,{error:'Invalid origin'},403);try{const id=existing(req),repository=progressRepository();if(id&&repository)await repository.remove(id);const r=response(req,null,{deleted:true});r.cookies.set(cookie,'',{path:'/',maxAge:0,httpOnly:true,sameSite:'strict',secure:req.nextUrl.protocol==='https:'});return r;}catch{return response(req,null,{error:'Deletion unavailable'},503);}
}
