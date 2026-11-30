

const flag=(value:string|undefined)=>value==='true';
const text=(value:string|undefined)=>(value??'').trim();
export function validateEnvironment(input:Record<string,string|undefined>){
 const errors:string[]=[];const optional=(key:string,pattern:RegExp)=>{if(text(input[key])&&!pattern.test(text(input[key])))errors.push(`${key} has an invalid format`);};
 for(const key of ['INDEXING_ENABLED','ENFORCE_HTTPS','ANALYTICS_CONFIGURATION_REVIEWED','CLARITY_CONFIGURATION_REVIEWED','NEXT_PUBLIC_CLARITY_ENABLED','NEXT_PUBLIC_MONITORING_ENABLED','AGGREGATE_METRICS_ENABLED'])if(text(input[key])&&!['true','false'].includes(text(input[key])))errors.push(`${key} must be true or false`);
 if(input.SITE_URL){try{const u=new URL(input.SITE_URL);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error();}catch{errors.push('SITE_URL must be a bare HTTPS origin');}}
 if(flag(input.INDEXING_ENABLED)&&!input.SITE_URL)errors.push('Indexing requires SITE_URL');
 if(input.NEXT_PUBLIC_ANALYTICS_MODE&&!['off','ga4','gtm'].includes(input.NEXT_PUBLIC_ANALYTICS_MODE))errors.push('NEXT_PUBLIC_ANALYTICS_MODE must be off (disabled), ga4 (Google Analytics), or gtm (Google Tag Manager)');
 optional('NEXT_PUBLIC_GA_MEASUREMENT_ID',/^G-[A-Z0-9]{5,20}$/);optional('NEXT_PUBLIC_GTM_CONTAINER_ID',/^GTM-[A-Z0-9]{4,20}$/);optional('NEXT_PUBLIC_CLARITY_PROJECT_ID',/^[a-z0-9]{5,30}$/);
 optional('SEARCH_CONSOLE_VERIFICATION',/^[A-Za-z0-9_-]{8,200}$/);optional('CONTACT_EMAIL',/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/);
 optional('NEXT_DIST_DIR',/^\.next(?:-[a-z-]+)?$/);
 if(input.DATABASE_URL&&!/^postgres(ql)?:\/\//.test(input.DATABASE_URL))errors.push('DATABASE_URL must use PostgreSQL');
 if(input.SENTRY_DSN){try{const u=new URL(input.SENTRY_DSN);if(u.protocol!=='https:'||!u.username||u.password||!/^\/[0-9]+$/.test(u.pathname)||!u.hostname.endsWith('.sentry.io'))throw Error();}catch{errors.push('SENTRY_DSN must be a hosted Sentry HTTPS DSN');}}
 if(input.FEEDBACK_WEBHOOK_URL){try{const u=new URL(input.FEEDBACK_WEBHOOK_URL);if(u.protocol!=='https:'||u.username||u.password||/^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[)/.test(u.hostname))throw Error();}catch{errors.push('FEEDBACK_WEBHOOK_URL must be a public HTTPS endpoint');}}
 return errors;
}

export {flag,text};
