import 'server-only';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {deities} from '@/features/deities/domain/deities';

export async function GET(request:Request){
  if(process.env.NODE_ENV==='production')return new Response('Not found',{status:404});
  const query=new URL(request.url).searchParams;
  const lod=query.get('lod')==='mobile'?'mobile':'desktop';
  const requested=query.get('deity'),id=deities.some(d=>d.id===requested&&d.id!=='shiva')?requested:'ganesh';
  const variant=id==='ganesh'&&query.get('variant')==='stone'?'ganesh-mia':`${id}-painted`;
  try{
    const file=await readFile(path.join(process.cwd(),'assets/murtis/candidates',variant,`${lod}.candidate.glb`));
    return new Response(new Uint8Array(file),{headers:{'Content-Type':'model/gltf-binary','Cache-Control':'no-store','Content-Disposition':`inline; filename="${variant}-${lod}.glb"`}});
  }catch{return new Response('Candidate is not prepared',{status:404});}
}
