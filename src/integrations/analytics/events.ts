

export const neutralPages:Record<string,string>={'/about':'About Divine Darshan','/help':'Application help','/privacy':'Privacy policy','/terms':'Terms of use','/cookies':'Cookie policy','/contact':'Contact'};
export function basePath(path:string){return path==='/hi'?'/':path.startsWith('/hi/')?path.slice(3):path;}
export function analyticsEligible(path:string,search='',hash=''){return !search&&!hash&&Object.hasOwn(neutralPages,basePath(path));}
export function recordingEligible(path:string,search='',hash=''){return !search&&!hash&&['/about','/help'].includes(basePath(path));}
export const eventNames=['page_view','navigation','session_engagement','application_load','language_change','share','outbound_link','interface_error'] as const;
export type PublicEvent=typeof eventNames[number];
export function safeAnalyticsEvent(name:unknown,path:string,fields:Record<string,unknown>={}){
 if(typeof name!=='string'||!eventNames.includes(name as PublicEvent)||!analyticsEligible(path))return null;
 const parameters:Record<string,string|number>={page_location:path,page_title:neutralPages[basePath(path)],page_referrer:''};
 const choice=(key:string,allowed:string[])=>{if(typeof fields[key]==='string'&&allowed.includes(fields[key] as string))parameters[key]=fields[key] as string;};
 choice('language',['en','hi']);choice('method',['copy','native']);choice('destination',['public_information','external']);choice('error_code',['runtime_error','asset_load_failed','api_failed']);choice('load_bucket',['fast','moderate','slow']);
 if(name==='session_engagement'&&typeof fields.engagement_time_msec==='number')parameters.engagement_time_msec=Math.max(1000,Math.min(60000,Math.round(fields.engagement_time_msec/1000)*1000));
 return {name:name as PublicEvent,parameters};
}
export function publicEvent(name:PublicEvent,fields:Record<string,unknown>={}){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('dd:public-event',{detail:{name,fields}}));}
