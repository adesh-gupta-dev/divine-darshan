

export const feedbackCategories=['accessibility','performance','interface'] as const;
export const feedbackLimits={min:10,max:1500} as const;
export type FeedbackCategory=typeof feedbackCategories[number];
export type FeedbackMessage={category:FeedbackCategory;message:string};

/** Shared by the form and server; unknown fields never reach the recipient. */
export function parseFeedback(body:unknown):(FeedbackMessage&{honeypot:boolean})|null{
 if(!body||typeof body!=='object')return null;
 const value=body as {category:FeedbackCategory;message:string;website?:unknown};
 if(Object.keys(value).some(key=>!['category','message','website'].includes(key))||!feedbackCategories.includes(value.category)||typeof value.message!=='string'||value.message.trim().length<feedbackLimits.min||value.message.length>feedbackLimits.max)return null;
 return {category:value.category,message:value.message.trim(),honeypot:!!value.website};
}
