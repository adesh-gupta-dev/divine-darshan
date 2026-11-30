import 'server-only';
import {database} from '@/server/db/client';
import type {parseMetric} from '@/integrations/monitoring/metrics';

type AggregateMetric=NonNullable<ReturnType<typeof parseMetric>>;
const memory=new Map<string,number>();
let memoryDay='';

/** Persist anonymous daily buckets, or bounded process-local counts without DB. */
export async function recordMetric(metric:AggregateMetric){
 const day=new Date().toISOString().slice(0,10),db=database();
 if(db){
  await db.dailyMetric.upsert({where:{day_metric_category_bucket:{day,...metric}},create:{day,...metric,count:1},update:{count:{increment:1}}});
  await db.dailyMetric.deleteMany({where:{day:{lt:new Date(Date.now()-30*86400000).toISOString().slice(0,10)}}});
 }else{
  if(memoryDay!==day){memory.clear();memoryDay=day;}
  const key=JSON.stringify(metric);
  memory.set(key,(memory.get(key)??0)+1);
 }
}
