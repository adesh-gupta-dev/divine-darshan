import 'server-only';
import {access,readFile} from 'node:fs/promises';
import path from 'node:path';
import {deities,getDeity} from '@/features/deities/domain/deities';
import {deityAudioPaths} from '@/features/audio/lib/deity-audio-paths';

export async function GET(request:Request){
  const id=new URL(request.url).searchParams.get('deity')??'shiva';
  if(!deities.some(d=>d.id===id))return Response.json({error:'Unknown shrine'},{status:400});
  const files=deityAudioPaths(getDeity(id).id);
  const exists=async(file:string)=>{try{await access(path.join(process.cwd(),'public',file));return true;}catch{return false;}};
  const [mantra,aarti]=await Promise.all([exists(files.mantra.slice(1)),exists(files.aarti.slice(1))]);
  let cues:unknown[]=[];try{const data=JSON.parse(await readFile(path.join(process.cwd(),'public','audio',files.cues),'utf8'));if(Array.isArray(data))cues=data;}catch{}
  return Response.json({mantra,aarti,cues});
}
