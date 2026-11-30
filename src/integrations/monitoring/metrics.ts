

export const metricNames=['LCP','INP','CLS','TTFB','application_load','model_load','share','language_change'] as const;
export type MetricName=typeof metricNames[number];
export function metricBucket(name:MetricName,value:number){const [good,poor]=name==='LCP'?[2500,4000]:name==='INP'?[200,500]:name==='CLS'?[.1,.25]:name==='TTFB'?[800,1800]:[2500,5000];return value<=good?'good':value<=poor?'needs-improvement':'poor';}
export function parseMetric(body:unknown){
 if(!body||typeof body!=='object'||Object.keys(body).some(k=>!['metric','value','category'].includes(k)))return null;
 const m=body as {metric:MetricName;value:number;category:string};if(!metricNames.includes(m.metric)||!Number.isFinite(m.value)||m.value<0||m.value>300000||!['experience','information'].includes(m.category))return null;
 return {metric:m.metric,category:m.category,bucket:metricBucket(m.metric,m.value)};
}
