import 'server-only';
import {database} from '@/server/db/client';
import type {GuideProgress} from '@/server/validation/progress';

/** The HTTP layer owns opt-in/cookies; this adapter owns only persistence. */
export function progressRepository(){
 const db=database();
 if(!db)return null;
 return {
  find:(id:string)=>db.progress.findUnique({where:{id}}),
  save:(id:string,value:GuideProgress)=>db.progress.upsert({where:{id},create:{id,...value},update:value}),
  remove:(id:string)=>db.progress.deleteMany({where:{id}}),
 };
}
