import 'server-only';
import {siteConfig} from '@/config/server';

export function sameOrigin(request:Request){const origin=request.headers.get('origin');return origin===new URL(request.url).origin||origin===siteConfig.origin;}
const limits=new Map<string,{count:number;until:number}>();
export function allowRequest(key:string,limit:number,now=Date.now()){let value=limits.get(key);if(!value||now>value.until){value={count:0,until:now+60000};limits.set(key,value);}return ++value.count<=limit;}
export async function boundedJson(request:Request,maxBytes=2048):Promise<unknown>{
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new Error('content_type');
 if(Number(request.headers.get('content-length'))>maxBytes)throw new Error('too_large');
 const reader=request.body?.getReader();if(!reader)throw new Error('invalid_json');let total=0;const chunks:Uint8Array[]=[];
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw new Error('too_large');}chunks.push(value);}
 const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}return JSON.parse(new TextDecoder().decode(bytes));
}
export const noStore={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
