

export const CONSENT_VERSION=1;
export const CONSENT_DAYS=180;
export type Consent={version:1;updatedAt:number;analytics:boolean;recording:boolean;diagnostics:boolean};
export const emptyConsent=():Consent=>({version:1,updatedAt:Date.now(),analytics:false,recording:false,diagnostics:false});
export function parseConsent(raw:string|null|undefined,now=Date.now()):Consent|null{
 try{const c=JSON.parse(raw??'null');if(!c||c.version!==1||!Number.isFinite(c.updatedAt)||c.updatedAt>now+300000||now-c.updatedAt>CONSENT_DAYS*86400000||['analytics','recording','diagnostics'].some(k=>typeof c[k]!=='boolean'))return null;return {version:1,updatedAt:c.updatedAt,analytics:c.analytics,recording:c.recording,diagnostics:c.diagnostics};}catch{return null;}
}
