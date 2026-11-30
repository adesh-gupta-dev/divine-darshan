import 'server-only';
import {steps} from '@/content/pooja-guides';

export type GuideProgress={step:number;completed:boolean};
export function parseProgress(body:unknown):GuideProgress|null{
 const value=body as GuideProgress;
 if(!value||Object.keys(value).some(key=>!['step','completed'].includes(key))||!Number.isInteger(value.step)||value.step<0||value.step>=steps.length||typeof value.completed!=='boolean'||value.completed&&value.step!==steps.length-1)return null;
 return {step:value.step,completed:value.completed};
}
